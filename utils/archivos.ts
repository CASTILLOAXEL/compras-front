/**
 * Descarga en el navegador un archivo recibido de la API (por ejemplo, el PDF de un contrato).
 */
export const guardarArchivo = (archivo: Blob, nombreArchivo: string) => {
  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')

  enlace.href = url
  enlace.download = nombreArchivo
  enlace.click()

  // Se libera la memoria del archivo cuando el navegador ya inició la descarga
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 *  abre el cuadro de impresión del navegador con un PDF recibido de la API.
 * El PDF se carga en un marco invisible y se imprime desde ahí, sin mostrar la página web.
 */
export const imprimirArchivo = (archivo: Blob) => {
  const url = URL.createObjectURL(archivo)
  const marco = document.createElement('iframe')

  marco.style.position = 'fixed'
  marco.style.width = '0'
  marco.style.height = '0'
  marco.style.border = '0'
  marco.src = url

  marco.onload = () => {
    marco.contentWindow?.focus()
    marco.contentWindow?.print()
  }

  document.body.appendChild(marco)

  // Se quita el marco un minuto después; para entonces la impresión ya tomó el documento
  setTimeout(() => {
    marco.remove()
    URL.revokeObjectURL(url)
  }, 60000)
}
