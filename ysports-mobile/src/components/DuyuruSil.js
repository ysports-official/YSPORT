/** Kurumun kendi duyurusunu silme düğmesi. Yetki firestore.rules'ta: yalnız yazan kurum ve yönetici silebilir. */
import { deleteDoc, doc, getFirestore } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import OnayliDugme from './OnayliDugme';

export default function DuyuruSil({ id, onSilindi }) {
  return <OnayliDugme yazi="Duyuruyu sil" baslik="Duyuru silinsin mi?" metin="Duyuru herkesten kalkar. Bu geri alınamaz." tus="Sil"
    olmadi="Duyuru silinemedi. İnternetini kontrol edip tekrar dene."
    is={async () => { await deleteDoc(doc(getFirestore(getApp()), 'duyurular', id)); onSilindi(id); }} />;
}
