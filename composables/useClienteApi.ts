import type { RespuestaApi } from '@/types/api'

type ParametrosConsulta = Record<string, unknown>

/**
 * Cliente de la API. Usa el cliente de nuxt-auth-sanctum, que:
 * - agrega el token (Authorization: Bearer ...)
 * - envía cada petición por el proxy /services, que la entrega a la API
 * - envía al login si la sesión venció (401)
 */
export const useClienteApi = () => {
  const clienteSanctum = useSanctumClient()

  const obtener = <T>(ruta: string, parametros?: ParametrosConsulta) =>
    clienteSanctum<RespuestaApi<T>>(ruta, { method: 'GET', query: parametros })

  const crear = <T>(ruta: string, datos: object) =>
    clienteSanctum<RespuestaApi<T>>(ruta, { method: 'POST', body: datos })

  const actualizar = <T>(ruta: string, datos: object) =>
    clienteSanctum<RespuestaApi<T>>(ruta, { method: 'PUT', body: datos })

  const eliminar = (ruta: string) =>
    clienteSanctum<RespuestaApi<null>>(ruta, { method: 'DELETE' })

  // Acciones que no son CRUD, por ejemplo: enviar, aprobar o rechazar una solicitud
  const enviar = <T>(ruta: string, datos: object = {}) =>
    clienteSanctum<RespuestaApi<T>>(ruta, { method: 'POST', body: datos })

  // Archivos que devuelve la API (por ejemplo, un PDF); se indican el resultado (Blob) y el tipo de respuesta ('blob')
  // acepta filtros, como el reporte de órdenes
  const descargar = (ruta: string, parametros?: ParametrosConsulta) =>
    clienteSanctum<Blob, 'blob'>(ruta, { method: 'GET', responseType: 'blob', query: parametros })

  return { obtener, crear, actualizar, eliminar, enviar, descargar }
}
