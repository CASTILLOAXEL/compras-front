<script setup lang="ts">
import type { Contrato } from '@/types/contrato'
import DialogoContrato from '@/components/contratos/DialogoContrato.vue'

useHead({ title: 'Detalle del contrato' })

const ruta = useRoute('contratos-id')
const contratoId = Number(ruta.params.id)

const { obtener, descargar } = useClienteApi()
const { exito, error: notificarError } = useNotificacion()

const contrato = ref<Contrato | null>(null)

const cargarContrato = async () => {
  try {
    const respuesta = await obtener<Contrato>(`/api/contratos/${contratoId}`)

    contrato.value = respuesta.data
  }
  catch (error) {
    notificarError(mensajeDeError(error))
    await navigateTo('/contratos')
  }
}

const estaAnulado = computed(() => contrato.value?.estado_contrato_id === ESTADOS_CONTRATO.ANULADO)

// Editar con el mismo diálogo del listado
const mostrarDialogo = ref(false)

// Contrato formal en PDF: lo genera el back y aquí solo se descarga
const descargandoPdf = ref(false)

const descargarPdf = async () => {
  descargandoPdf.value = true

  try {
    const archivo = await descargar(`/api/contratos/${contratoId}/pdf`)

    guardarArchivo(archivo, `Contrato-${numeroContrato(contratoId)}.pdf`)
    exito('Contrato descargado en PDF.')
  }
  catch {
    notificarError('No se pudo generar el PDF del contrato, intente de nuevo.')
  }
  finally {
    descargandoPdf.value = false
  }
}

onMounted(cargarContrato)
</script>

<template>
  <div>
    <template v-if="contrato">
      <!-- Encabezado: número, estado y acciones -->
      <div class="d-flex flex-wrap justify-space-between align-center gap-4 mb-6">
        <div class="d-flex align-center gap-3">
          <IconBtn to="/contratos">
            <VIcon icon="tabler-arrow-left" />
            <VTooltip activator="parent">
              Volver al listado
            </VTooltip>
          </IconBtn>
          <h4 class="text-h4">
            Contrato {{ numeroContrato(contrato.id) }}
          </h4>
          <VChip
            :color="colorEstadoContrato(contrato.estado_contrato_id)"
            size="small"
            label
          >
            {{ contrato.estado_contrato?.nombre }}
          </VChip>
        </div>

        <div class="d-flex flex-wrap gap-4">
          <VBtn
            v-if="!estaAnulado && $can('editar contratos', 'Contrato')"
            variant="tonal"
            prepend-icon="tabler-pencil"
            @click="mostrarDialogo = true"
          >
            Editar
          </VBtn>
          <VBtn
            prepend-icon="tabler-file-type-pdf"
            :loading="descargandoPdf"
            @click="descargarPdf"
          >
            Descargar PDF
          </VBtn>
        </div>
      </div>

      <VAlert
        v-if="estaAnulado"
        type="error"
        variant="tonal"
        class="mb-6"
      >
        Este contrato fue anulado: queda como registro histórico y no se puede modificar.
      </VAlert>

      <!-- Proveedor -->
      <VCard class="mb-6">
        <VCardItem>
          <VCardTitle>Proveedor</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              md="6"
            >
              <small class="text-disabled">Nombre o razón social</small>
              <p class="text-body-1 font-weight-medium mb-0">
                <NuxtLink
                  v-if="$can('ver proveedores', 'Proveedor')"
                  :to="`/proveedores/${contrato.proveedor_id}`"
                >
                  {{ contrato.proveedor?.razon_social }}
                </NuxtLink>
                <span v-else>{{ contrato.proveedor?.razon_social }}</span>
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">NIT</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ contrato.proveedor?.nit }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Persona de contacto</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ contrato.proveedor?.persona_contacto }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Teléfono</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ contrato.proveedor?.telefono }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="9"
            >
              <small class="text-disabled">Correo electrónico</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ contrato.proveedor?.correo }}
              </p>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Datos del contrato -->
      <VCard>
        <VCardItem>
          <VCardTitle>Datos del contrato</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Tipo de contrato</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ contrato.tipo_producto?.nombre }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Fecha de inicio</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ formatoFecha(contrato.fecha_inicio) }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Fecha de finalización</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ formatoFecha(contrato.fecha_fin) }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">Monto</small>
              <p class="text-h5 text-primary mb-0">
                {{ formatoQuetzales(Number(contrato.monto)) }}
              </p>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Solo se monta si se puede editar (carga proveedores y tipos para sus combos) -->
      <DialogoContrato
        v-if="!estaAnulado && $can('editar contratos', 'Contrato')"
        v-model="mostrarDialogo"
        :contrato="contrato"
        @guardado="cargarContrato"
      />
    </template>

    <VCard
      v-else
      class="pa-12 text-center"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VCard>
  </div>
</template>
