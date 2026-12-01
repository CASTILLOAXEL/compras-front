<script setup lang="ts">
import type { Proveedor } from '@/types/proveedor'

useHead({ title: 'Detalle del proveedor' })

const ruta = useRoute('proveedores-id')
const proveedorId = Number(ruta.params.id)

const { obtener } = useClienteApi()
const { error: notificarError } = useNotificacion()

const proveedor = ref<Proveedor | null>(null)

const cargarProveedor = async () => {
  try {
    const respuesta = await obtener<Proveedor>(`/api/proveedores/${proveedorId}`)

    proveedor.value = respuesta.data
  }
  catch (error) {
    notificarError(mensajeDeError(error))
    await navigateTo('/proveedores')
  }
}

// Ubicación completa: aldea (si tiene), municipio y departamento
const ubicacion = computed(() => {
  const direccion = proveedor.value?.direccion

  return [
    direccion?.aldea?.nombre,
    direccion?.municipio?.nombre,
    direccion?.municipio?.departamento?.nombre,
  ].filter(Boolean).join(', ')
})

onMounted(cargarProveedor)
</script>

<template>
  <div>
    <template v-if="proveedor">
      <!-- Encabezado: razón social, estado y acción de editar -->
      <div class="d-flex flex-wrap justify-space-between align-center gap-4 mb-6">
        <div class="d-flex align-center gap-3">
          <IconBtn to="/proveedores">
            <VIcon icon="tabler-arrow-left" />
            <VTooltip activator="parent">
              Volver al listado
            </VTooltip>
          </IconBtn>
          <h4 class="text-h4">
            {{ proveedor.razon_social }}
          </h4>
          <VChip
            :color="proveedor.estado ? 'success' : 'secondary'"
            size="small"
            label
          >
            {{ proveedor.estado ? 'Activo' : 'Inactivo' }}
          </VChip>
        </div>

        <VBtn
          v-if="$can('editar proveedores', 'Proveedor')"
          variant="tonal"
          prepend-icon="tabler-pencil"
          :to="`/proveedores/${proveedor.id}/editar`"
        >
          Editar
        </VBtn>
      </div>

      <!-- Datos del proveedor -->
      <VCard class="mb-6">
        <VCardItem>
          <VCardTitle>Datos del proveedor</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              md="6"
            >
              <small class="text-disabled">Nombre o razón social</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.razon_social }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">NIT</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.nit }}
              </p>
            </VCol>
            <VCol
              cols="12"
              sm="6"
              md="3"
            >
              <small class="text-disabled">DPI</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.dpi ?? 'No registrado' }}
              </p>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Contacto -->
      <VCard class="mb-6">
        <VCardItem>
          <VCardTitle>Contacto</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              md="4"
            >
              <small class="text-disabled">Persona de contacto</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.persona_contacto }}
              </p>
            </VCol>
            <VCol
              cols="12"
              md="4"
            >
              <small class="text-disabled">Teléfono</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.telefono }}
              </p>
            </VCol>
            <VCol
              cols="12"
              md="4"
            >
              <small class="text-disabled">Correo electrónico</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.correo }}
              </p>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Dirección -->
      <VCard>
        <VCardItem>
          <VCardTitle>Dirección</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              md="6"
            >
              <small class="text-disabled">Ubicación</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ ubicacion }}
              </p>
            </VCol>
            <VCol
              cols="12"
              md="6"
            >
              <small class="text-disabled">Dirección</small>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ proveedor.direccion?.detalle }}
              </p>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>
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
