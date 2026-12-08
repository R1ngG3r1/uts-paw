import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import "./Tambah.css";

const URL_SARAN = "http://127.0.0.1:8001/saran-kategori";

const AWAL = {
  judul: "",
  kategori: "Daun",
  namaLatin: "",
  frekuensiSiram: "",
  kebutuhanCahaya: "Tinggi",
};

export default function Tambah() {
  const { tambah } = useKoleksi();
  const navigate = useNavigate();
  const [form, setForm] = useState(AWAL);
  const [galat, setGalat] = useState("");
  const [saran, setSaran] = useState(null);
  const [memuatSaran, setMemuatSaran] = useState(false);
  const [statusSaran, setStatusSaran] = useState("");
  const [galatSaran, setGalatSaran] = useState("");
  const permintaan = useRef(null);

  useEffect(() => {
    return () => {
      const controller = permintaan.current;
      permintaan.current = null;
      controller?.abort();
    };
  }, []);

  function ubah(event) {
    const { name, value } = event.target;
    setForm((lama) => ({ ...lama, [name]: value }));

    if (name === "judul" || name === "namaLatin") {
      setSaran(null);
      setStatusSaran("");
      setGalatSaran("");
    }
  }

  async function mintaSaran() {
    if (permintaan.current) return;

    const judul = form.judul.trim();
    const namaLatin = form.namaLatin.trim();

    setSaran(null);
    setStatusSaran("");
    setGalatSaran("");

    if (judul.length < 3) {
      setGalatSaran("Isi judul minimal 3 karakter sebelum meminta saran.");
      return;
    }

    const controller = new AbortController();
    permintaan.current = controller;
    setMemuatSaran(true);

    try {
      const respons = await fetch(URL_SARAN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, namaLatin: namaLatin || null }),
        signal: controller.signal,
      });

      if (!respons.ok) {
        throw new Error("Saran AI gagal dimuat. Coba lagi atau pilih kategori sendiri.");
      }

      setSaran(await respons.json());
    } catch (error) {
      if (permintaan.current !== controller) return;

      if (error.name === "AbortError") {
        setStatusSaran("Permintaan saran dibatalkan.");
      } else {
        setGalatSaran(error.message);
      }
    } finally {
      if (permintaan.current === controller) {
        permintaan.current = null;
        setMemuatSaran(false);
      }
    }
  }

  async function simpan(event) {
    event.preventDefault();

    const judul = form.judul.trim();
    if (judul.length < 3) {
      setGalat("Judul wajib diisi, minimal 3 karakter.");
      return;
    }

    const nilaiSiram = form.frekuensiSiram.trim();
    if (nilaiSiram !== "" && !/^\d+$/.test(nilaiSiram)) {
      setGalat("Frekuensi siram harus berupa bilangan bulat minimal 0.");
      return;
    }

    setGalat("");
    const berhasil = await tambah({
      ...form,
      judul,
      frekuensiSiram: nilaiSiram === "" ? null : Number(nilaiSiram),
      kebutuhanCahaya: form.kebutuhanCahaya.toLowerCase(),
    });

    if (berhasil) navigate("/koleksi");
  }

  return (
    <section>
      <form className="formulir" onSubmit={simpan} noValidate>
        <h1>Tambah Tanaman</h1>

        <label htmlFor="judul">Judul</label>
        <input
          id="judul"
          name="judul"
          value={form.judul}
          onChange={ubah}
          disabled={memuatSaran}
        />
        {galat && <p role="alert">{galat}</p>}

        <label htmlFor="namaLatin">Nama Latin</label>
        <input
          id="namaLatin"
          name="namaLatin"
          value={form.namaLatin}
          onChange={ubah}
          disabled={memuatSaran}
        />

        <div>
          <button type="button" onClick={mintaSaran} disabled={memuatSaran}>
            Minta Saran AI
          </button>{" "}
          <button
            type="button"
            onClick={() => permintaan.current?.abort()}
            disabled={!memuatSaran}
          >
            Batal
          </button>
        </div>

        {memuatSaran && <p role="status">AI sedang menyarankan kategori...</p>}
        {statusSaran && <p role="status">{statusSaran}</p>}
        {galatSaran && <p role="alert">{galatSaran}</p>}

        {saran && (
          <div>
            <strong>Saran kategori dibuat AI</strong>
            {saran.kategori ? (
              <>
                <p>{saran.kategori}. Periksa saran sebelum menyimpan.</p>
                <button
                  type="button"
                  onClick={() =>
                    setForm((lama) => ({ ...lama, kategori: saran.kategori }))
                  }
                >
                  Pakai saran
                </button>
              </>
            ) : (
              <p>AI belum yakin. Silakan pilih kategori secara manual.</p>
            )}
          </div>
        )}

        <label htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
          <option>Daun</option>
          <option>Bunga</option>
          <option>Sukulen</option>
          <option>Gantung</option>
        </select>

        <label htmlFor="frekuensiSiram">Frekuensi Siram</label>
        <input
          id="frekuensiSiram"
          name="frekuensiSiram"
          value={form.frekuensiSiram}
          onChange={ubah}
        />

        <label htmlFor="kebutuhanCahaya">Kebutuhan Cahaya</label>
        <select
          id="kebutuhanCahaya"
          name="kebutuhanCahaya"
          value={form.kebutuhanCahaya}
          onChange={ubah}
        >
          <option>Tinggi</option>
          <option>Sedang</option>
          <option>Teduh</option>
        </select>

        <button type="submit" disabled={memuatSaran}>Simpan</button>
      </form>
    </section>
  );
}