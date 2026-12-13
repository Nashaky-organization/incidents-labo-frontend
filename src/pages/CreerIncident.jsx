import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { MessageErreur } from '../components/EtatsAffichage';

export default function CreerIncident() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [locaux, setLocaux] = useState([]);
  const [batiment, setBatiment] = useState(searchParams.get('batiment') || '');
  const [localId, setLocalId] = useState(searchParams.get('localId') || '');
  const [postes, setPostes] = useState([]);
  const [description, setDescription] = useState('');
  const [priorite, setPriorite] = useState('MOYENNE');
  const [posteId, setPosteId] = useState(searchParams.get('posteId') || '');
  const [technicienAssigne, setTechnicienAssigne] = useState('');
  const [erreur, setErreur] = useState(null);
  const [estEnCours, setEstEnCours] = useState(false);

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  const batiments = useMemo(() => {
    const uniques = new Set(locaux.map((e) => e.batiment).filter(Boolean));
    return Array.from(uniques).sort((a, b) => a.localeCompare(b, 'fr', {numeric: true}));
  }, [locaux]);

  const locauxFiltres = useMemo(() => {
    if (!batiment) return [];
    return locaux.filter((e) => e.batiment === batiment);
  }, [locaux, batiment]);

  useEffect(() => {
    if (!localId) return;

    api.listerPostes(localId)
      .then(setPostes)
      .catch((err) => setErreur(err.message));
  }, [localId]);

  function changerBatiment(nouveauBatiment) {
    setBatiment(nouveauBatiment);
    setLocalId('');
    setPosteId('');
    setPostes([]);
  }

  function changerLocal(nouveauLocalId) {
    setLocalId(nouveauLocalId);
    setPosteId('');
    if(!nouveauLocalId) setPostes([]);
  }

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    if (!batiment || !localId || !posteId) {
      setErreur('Veuillez sélectionner un bâtiment, un local et un poste.');
      return;
    }
    setEstEnCours(true);
    try {
      const incident = await api.creerIncident({
        description,
        priorite,
        posteId: Number(posteId),
        technicienAssigne: technicienAssigne || null,
      });
      navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEstEnCours(false);
    }
  }

  return (
    <section>
      <h1>Signaler un incident</h1>
      {erreur && <MessageErreur message={erreur} />}
      <form className="formulaire" onSubmit={soumettre}>
        <label>
          Description du problème
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={4}
          />
        </label>

        <label>
          Bâtiment
          <select value={batiment} onChange={(e) => changerBatiment(e.target.value)} required>
            <option value="">-- Sélectionner un bâtiment --</option>
            {batiments.map((nomBatiment) => (
              <option key={nomBatiment} value={nomBatiment}>
                {nomBatiment}
              </option>
            ))}
          </select>
        </label>

        <label>
          Local
          <select value={localId} onChange={(e) => changerLocal(e.target.value)} disabled={locauxFiltres.length === 0} required>
            <option value="">
              {batiment ? locauxFiltres.length === 0? '-- Aucun local disponible':'-- Sélectionner un local --' : '-- Choisissez d’abord un bâtiment --'}
            </option>
            {locauxFiltres.map((local) => (
              <option key={local.id} value={local.id}>
                {local.nom}
              </option>
            ))}
          </select>
        </label>

        <label>
          Poste concerné
          <select value={posteId} onChange={(e) => setPosteId(e.target.value)} disabled={postes.length === 0} required>
            <option value="">
              {localId ? postes.length === 0? '-- Aucun poste disponible --': '-- Sélectionner un poste --' : '-- Choisissez d’abord un local --'}
            </option>
            {postes.map((poste) => (
              <option key={poste.id} value={poste.id}>
                Poste {poste.numero} ({poste.etat})
              </option>
            ))}
          </select>
        </label>

        <label>
          Priorité
          <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
            <option value="HAUTE">Haute</option>
            <option value="MOYENNE">Moyenne</option>
            <option value="BASSE">Basse</option>
          </select>
        </label>

        <label>
          Technicien assigné (optionnel)
          <input
            type="text"
            value={technicienAssigne}
            onChange={(e) => setTechnicienAssigne(e.target.value)}
          />
        </label>

        <button type="submit" className="bouton bouton--principal" disabled={estEnCours}>
          {estEnCours ? 'Envoi…' : 'Signaler l’incident'}
        </button>
      </form>
    </section>
  );
}