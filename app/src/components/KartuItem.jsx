import { Link } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import TombolFavorit from "./TombolFavorit.jsx";

export default function KartuItem({ item }) {
  const { id, judul, kategori, namaLatin, frekuensiSiram, kebutuhanCahaya } = item;
  const { ubahFavorit } = useKoleksi();

  return (
    <article className="kartu">
      <h3>
        <Link to={`/koleksi/${id}`}>{judul}</Link>
      </h3>
      <p>
        {kategori} · {namaLatin} · siram {frekuensiSiram}x seminggu · cahaya{" "}
        {kebutuhanCahaya}
      </p>
      <TombolFavorit
        nilai={Boolean(item.favorit)}
        onUbah={(nilai) => ubahFavorit(item, nilai)}
      />
    </article>
  );
}