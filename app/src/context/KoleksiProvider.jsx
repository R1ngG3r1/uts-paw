import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const URL_ITEM = 'http://127.0.0.1:8001/item'

async function panggilApi(jalur = '', options) {
  const respons = await fetch(`${URL_ITEM}${jalur}`, options)

  if (!respons.ok) {
    const data = await respons.json().catch(() => ({}))
    const pesan = typeof data.detail === 'string'
      ? data.detail
      : `Permintaan ke API gagal (${respons.status}).`

    throw new Error(pesan)
  }

  if (respons.status !== 204) {
    return respons.json()
  }
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [galatAksi, setGalatAksi] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    panggilApi('', { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setItems(data)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  async function jalankan(aksi) {
    setGalatAksi('')

    try {
      await aksi()
      return true
    } catch (err) {
      setGalatAksi(err.message)
      return false
    }
  }

  function tambah(item) {
    return jalankan(async () => {
      const baru = await panggilApi('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })
      setItems((lama) => [...lama, baru])
    })
  }

  async function hapusDariApi(id) {
    await panggilApi(`/${id}`, { method: 'DELETE' })
    setItems((lama) => lama.filter((item) => item.id !== id))
  }

  function hapus(id) {
    return jalankan(() => hapusDariApi(id))
  }

  function ubahFavorit(item, favorit) {
    return jalankan(async () => {
      const { id, ...data } = item
      const terbaru = await panggilApi(`/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, favorit }),
      })
      setItems((lama) => lama.map((baris) => baris.id === id ? terbaru : baris))
    })
  }

  function reset() {
    return jalankan(async () => {
      for (const { id } of items) {
        await hapusDariApi(id)
      }
    })
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, hapus, reset, ubahFavorit }}>
      {galatAksi && <p role="alert">{galatAksi}</p>}
      {children}
    </KoleksiContext.Provider>
  )
}