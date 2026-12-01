<script setup lang="ts">
import type { Orden } from '@/types/orden'
import DialogoRecepcion from '@/components/ordenes/DialogoRecepcion.vue'

useHead({ title: 'Órdenes de compra' })

const { obtener, enviar } = useClienteApi()
const { exito, error: notificarError } = useNotificacion()
const { proveedores, cargarProveedores } = useCatalogosCompras()

const filtros = ref({
  numero: '',
  proveedor_id: null as number | null,
  estado_orden_id: null as number | null,
})

const {
  registros: ordenes,
  totalRegistros,
  cargando,
  opciones,
  cargar, //  para refrescar la tabla después de recibir o cancelar
  alCambiarOpciones,
} = useTablaPaginada<Orden>('/api/ordenes', filtros)

const encabezados = [
  { title: 'Número', key: 'numero' },
  { title: 'Fecha de emisión', key: 'fecha_emision' },
  { title: 'Proveedor', key: 'proveedor', sortable: false },
  { title: 'Solicitud', key: 'solicitud', sortable: false },
  { title: 'Total', key: 'total', sortable: false, align: 'end' as const },
  { title: 'Estado', key: 'estado_orden_id' },
  { title: 'Acciones', key: 'acciones', sortable: false, align: 'center' as const },
]

// solo una orden emitida se recibe; y solo se cancela si aún no tiene entregas
const estaEmitida = (orden: Orden) => orden.estado_orden_id === ESTADOS_ORDEN.EMITIDA
const puedeCancelarse = (orden: Orden) => estaEmitida(orden) && (orden.recepciones_count ?? 0) === 0

// registrar recepción desde el listado.
// El listado no trae los ítems con lo pendiente, así que primero se pide la orden completa.
const ordenParaRecepcion = ref<Orden | null>(null)
const mostrarDialogoRecepcion = ref(false)
const ordenCargandoId = ref<number | null>(null)

const abrirRecepcion = async (orden: Orden) => {
  ordenCargandoId.value = orden.id

  try {
    const respuesta = await obtener<Orden>(`/api/ordenes/${orden.id}`)

    ordenParaRecepcion.value = respuesta.data

    // Se espera a que el diálogo reciba la orden antes de abrirlo, para que arme sus renglones
    await nextTick()
    mostrarDialogoRecepcion.value = true
  }
  catch (error) {
    notificarError(mensajeDeError(error))
  }
  finally {
    ordenCargandoId.value = null
  }
}

// El diálogo ya muestra el mensaje de éxito; aquí solo se refresca la tabla (estado y entregas)
const alRegistrarRecepcion = () => cargar()

//  cancelar desde el listado, con confirmación
const ordenACancelar = ref<Orden | null>(null)
const mostrarConfirmacionCancelar = ref(false)
const cancelando = ref(false)

const confirmarCancelacion = (orden: Orden) => {
  ordenACancelar.value = orden
  mostrarConfirmacionCancelar.value = true
}

const cancelarOrden = async () => {
  if (!ordenACancelar.value)
    return

  cancelando.value = true

  try {
    const respuesta = await enviar<Orden>(`/api/ordenes/${ordenACancelar.value.id}/cancelar`)

    exito(respuesta.message)
    mostrarConfirmacionCancelar.value = false
    await cargar()
  }
  catch (error) {
    notificarError(mensajeDeError(error))
  }
  finally {
    cancelando.value = false
  }
}

onMounted(cargarProveedores)
</script>

<template>
  <div>
    <div class="mb-6">
      <h4 class="text-h4 mb-1">
        Órdenes de compra
      </h4>
      <p class="mb-0">
        Se generan desde una solicitud aprobada y se reciben en una o varias entregas.
      </p>
    </div>

    <VCard>
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="4"
          >
            <AppTextField
              v-model="filtros.numero"
              placeholder="Buscar por número"
              prepend-inner-icon="tabler-search"
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="4"
          >
            <AppAutocomplete
              v-model="filtros.proveedor_id"
              placeholder="Todos los proveedores"
              :items="proveedores"
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="4"
          >
            <AppSelect
              v-model="filtros.estado_orden_id"
              placeholder="Todos los estados"
              :items="OPCIONES_ESTADO_ORDEN"
              clearable
            />
          </VCol>
        </VRow>
      </VCardText>

      <VDivider />

      <VDataTableServer
        :headers="encabezados"
        :items="ordenes"
        :items-length="totalRegistros"
        :items-per-page="opciones.itemsPerPage"
        :page="opciones.page"
        :loading="cargando"
        loading-text="Cargando órdenes..."
        @update:options="alCambiarOpciones"
      >
        <template #item.numero="{ item }">
          <NuxtLink
            :to="`/ordenes/${item.id}`"
            class="font-weight-medium"
          >
            {{ item.numero }}
          </NuxtLink>
        </template>

        <template #item.fecha_emision="{ item }">
          {{ formatoFecha(item.fecha_emision) }}
        </template>

        <template #item.proveedor="{ item }">
          {{ item.proveedor?.razon_social }}
        </template>

        <template #item.solicitud="{ item }">
          <NuxtLink
            v-if="item.solicitud"
            :to="`/solicitudes/${item.solicitud.id}`"
          >
            {{ item.solicitud.numero }}
          </NuxtLink>
        </template>

        <template #item.total="{ item }">
          {{ formatoQuetzales(item.total) }}
        </template>

        <template #item.estado_orden_id="{ item }">
          <VChip
            :color="colorEstadoOrden(item.estado_orden_id)"
            size="small"
            label
          >
            {{ item.estado_orden?.nombre }}
          </VChip>
        </template>

        <!-- en las emitidas se agregan Registrar recepción y Cancelar -->
        <template #item.acciones="{ item }">
          <div class="d-flex justify-center align-center gap-1">
            <IconBtn :to="`/ordenes/${item.id}`">
              <VIcon icon="tabler-eye" />
              <VTooltip activator="parent">
                Ver detalle y recepciones
              </VTooltip>
            </IconBtn>

            <VBtn
              v-if="estaEmitida(item) && $can('recibir ordenes', 'Orden')"
              icon
              size="small"
              variant="tonal"
              color="success"
              :loading="ordenCargandoId === item.id"
              @click="abrirRecepcion(item)"
            >
              <VIcon icon="tabler-truck-delivery" />
              <VTooltip activator="parent">
                Registrar recepción
              </VTooltip>
            </VBtn>

            <IconBtn
              v-if="puedeCancelarse(item) && $can('cancelar ordenes', 'Orden')"
              @click="confirmarCancelacion(item)"
            >
              <VIcon
                icon="tabler-ban"
                color="error"
              />
              <VTooltip activator="parent">
                Cancelar orden
              </VTooltip>
            </IconBtn>
          </div>
        </template>

        <template #no-data>
          <div class="py-8 text-center">
            <img
              src="/images/guayacan/cooper.png"
              alt="Cooper"
              style="block-size: 110px;"
            >
            <p class="mt-4 mb-0">
              No hay órdenes que mostrar.
            </p>
          </div>
        </template>
      </VDataTableServer>
    </VCard>

    <!-- solo se monta para quien puede recibir y con una orden ya cargada -->
    <DialogoRecepcion
      v-if="ordenParaRecepcion && $can('recibir ordenes', 'Orden')"
      v-model="mostrarDialogoRecepcion"
      :orden="ordenParaRecepcion"
      @registrada="alRegistrarRecepcion"
    />

    <DialogoConfirmacion
      v-model="mostrarConfirmacionCancelar"
      titulo="¿Cancelar la orden?"
      :mensaje="`La orden ${ordenACancelar?.numero} quedará cancelada y no podrá recibirse.`"
      texto-confirmar="Sí, cancelar"
      :cargando="cancelando"
      @confirmar="cancelarOrden"
    />
  </div>
</template>
