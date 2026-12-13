import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import GrilleKpi from '../components/GrilleKpi';

export default function ListePostes() {
  const { localId } = useParams();
  const [local, setLocal] = useState(null);
  const [postes, setPostes] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [filtreEtat, setFiltreEtat] = useState('TOUS');
  const [erreur, setErreur] = useState(null);
  const [statAPI, setStatAPI] = useState(null);

  useEffect(() => {
    Promise.all([
      api.trouverLocal(localId),
      api.listerPostes(localId),
      api.listerIncidents(),
      api.obtenirStatLocal(localId)
    ]).then(([localCharge, postesCharges, incidentsCharges, stat]) => {
        setLocal(localCharge);
        setPostes(postesCharges);
        setIncidents(incidentsCharges);
        setStatAPI(stat);
      }).catch((e) => setErreur(e.message));
  }, [localId]);
  
  const stats = useMemo(() => {
    if (!postes) return { total: 0, fonctionnels: 0, horsService: 0, incidentsActifs: 0, tempsMoyen: 'N/A', postPlusSignaler: 'AUCUN' };
    const incidentOuvert = statAPI.nbIncidentOuvert ?? 0;
    const horsService = postes.filter((p) => p.etat === 'HORS_SERVICE').length;
    const postePlusSignale = postes.find((p) => p.id === statAPI?.postePlusSignalerId);
    return {
      total: postes.length,
      fonctionnels: postes.length - horsService,
      horsService,
      incidentsActifs: incidentOuvert,
      tempsMoyen: statAPI?.tempsMoyenResolution != null? `${statAPI.tempsMoyenResolution} min`: 'N/A',
      postPlusSignale: postePlusSignale? postePlusSignale.numero: 'AUCUN',
      aUnPostePlusSignale: Boolean(postePlusSignale)
    };
  }, [postes, incidents, statAPI]);

  const postesFiltres = useMemo(() => {
    if (!postes) return [];
    if (filtreEtat === 'TOUS') return postes;
    if (filtreEtat === 'HORS_SERVICE') return postes.filter((p) => p.etat === 'HORS_SERVICE');
    return postes.filter((p) => p.etat !== 'HORS_SERVICE');
  }, [postes, filtreEtat]);

  function incidentsPourPoste(posteId) {
    return incidents.filter((i) => i.posteId === posteId && !['RESOLU', 'FERME'].includes(i.statut));
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!postes || !local) return <Chargement />;

  return (
    <section>
      <Link to="/" className="lien-retour">
        ← Retour aux locaux
      </Link>

      <div className="entete-page">
        <div>
          <div className="carte__meta">SECTEUR // BÂTIMENT {local.batiment}</div>
          <h1>Postes — {local.nom}</h1>
        </div>

        <Link className="bouton bouton--principal" to={`/incidents/nouveau?batiment=${encodeURIComponent(local.batiment)}&localId=${local.id}`}>
          + Signaler un incident
        </Link>
      </div>

      <GrilleKpi
        items={[
          { label: 'TOTAL POSTES', valeur: stats.total },
          { label: 'FONCTIONNELS', valeur: stats.fonctionnels, variante: 'succes' },
          { label: 'HORS SERVICE', valeur: stats.horsService, variante: 'danger' },
          { label: 'TICKETS ACTIFS', valeur: stats.incidentsActifs, variante: 'avertissement' },
          { label: 'MOY. RÉSOLUTION', valeur: stats.tempsMoyen},
          { label: 'POSTE + SIGNALÉ', valeur: stats.postPlusSignale, variante: stats.aUnPostePlusSignale? 'danger': undefined}
        ]}
      />

      <div className="barre-filtres">
        <div className="onglets-secteur">
          <button type="button" className={`bouton ${filtreEtat === 'TOUS' ? 'bouton--actif' : ''}`} onClick={() => setFiltreEtat('TOUS')}>
            TOUS ({stats.total})
          </button>
          <button type="button" className={`bouton ${filtreEtat === 'FONCTIONNEL' ? 'bouton--actif' : ''}`} onClick={() => setFiltreEtat('FONCTIONNEL')}>
            FONCTIONNELS ({stats.fonctionnels})
          </button>
          <button type="button" className={`bouton ${filtreEtat === 'HORS_SERVICE' ? 'bouton--actif' : ''}`} onClick={() => setFiltreEtat('HORS_SERVICE')}>
            HORS SERVICE ({stats.horsService})
          </button>
        </div>
      </div>

      {postesFiltres.length === 0 && (
        <p className="etat-info">Aucun poste enregistré pour ce filtre.</p>
      )}

      <ul className="liste-cartes">
        {postesFiltres.map((poste) => {
          const estHS = poste.etat === 'HORS_SERVICE';
          const ticketsActifs = incidentsPourPoste(poste.id);

          return (
            <li key={poste.id} className={`carte ${estHS ? 'carte--danger' : ''}`}>
              <div className="carte__haut">
                <span className="carte__meta">TERMINAL // #{poste.id}</span>
                <span className={`badge badge--${estHS ? 'danger' : 'succes'}`}>
                  {poste.etat}
                </span>
              </div>

              <h2>Poste {poste.numero}</h2>

              <p>
                {ticketsActifs.length > 0 ? `${ticketsActifs.length} incident(s) actif(s) sur ce terminal` : 'Aucune anomalie signalée'}
              </p>

              <div className="carte__pied">
                {ticketsActifs.length > 0 ? (
                  <Link to={`/incidents/${ticketsActifs[0].id}`}>
                    VOIR TICKET #{ticketsActifs[0].id} →
                  </Link>
                ) : (
                  <Link
                    to={`/incidents/nouveau?batiment=${encodeURIComponent(local.batiment)}&localId=${local.id}&posteId=${poste.id}`}
                  >
                    SIGNALER UNE PANNE →
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}