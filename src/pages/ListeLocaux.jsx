import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import GrilleKpi from '../components/GrilleKpi';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [postes, setPostes] = useState([]);
  const [filtreBatiment, setFiltreBatiment] = useState('TOUS');
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes()])
      .then(([locauxCharges, postesCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
      }).catch((e) => setErreur(e.message));
  }, []);

  const stats = useMemo(() => {
    if (!locaux) return { totalLocaux: 0, batiments: 0, totalPostes: 0, horsService: 0 };
    const batimentsUniques = new Set(locaux.map((l) => l.batiment).filter(Boolean));
    return {
      totalLocaux: locaux.length,
      batiments: batimentsUniques.size,
      totalPostes: postes.length,
      horsService: postes.filter((p) => p.etat === 'HORS_SERVICE').length,
    };
  }, [locaux, postes]);

  const batiments = useMemo(() => {
    if (!locaux) return [];
    return Array.from(new Set(locaux.map((l) => l.batiment).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fr', {numeric:true}));
  }, [locaux]);

  const locauxParBatiment = useMemo(() => {
    if (!locaux) return [];
    const batimentsAffiches = filtreBatiment === 'TOUS' ? batiments : batiments.filter((b) => b === filtreBatiment);

    return batimentsAffiches.map((bat) => ({
      batiment: bat,
      items: locaux.filter((l) => l.batiment === bat),
    }));
  }, [locaux, batiments, filtreBatiment]);

  function statsLocal(localId) {
    const postesDuLocal = postes.filter((p) => p.localId === localId);
    const total = postesDuLocal.length;
    const hs = postesDuLocal.filter((p) => p.etat === 'HORS_SERVICE').length;
    const enService = total - hs;
    const pourcentage = total > 0 ? Math.round((enService / total) * 100) : null;
    return { total, enService, hs, pourcentage };
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  return (
    <section>
      <div className="entete-page">
        <div>
          <h1>Locaux</h1>
          <p className="sous-titre">
            Sélectionnez un local pour consulter ses postes informatiques.
          </p>
        </div>

        <div className="onglets-secteur">
          <button type="button" className={`bouton ${filtreBatiment === 'TOUS' ? 'bouton--actif' : ''}`} onClick={() => setFiltreBatiment('TOUS')}>
            TOUS ({locaux.length})
          </button>
          {batiments.map((bat) => (
            <button key={bat} type="button" className={`bouton ${filtreBatiment === bat ? 'bouton--actif' : ''}`} onClick={() => setFiltreBatiment(bat)}>
              SECTEUR {bat}
            </button>
          ))}
        </div>
      </div>

      <GrilleKpi
        items={[
          { label: 'LOCAUX ACTIFS', valeur: stats.totalLocaux },
          { label: 'BÂTIMENTS / SECTEURS', valeur: stats.batiments },
          { label: 'POSTES DÉPLOYÉS', valeur: stats.totalPostes, variante: 'succes' },
          { label: 'POSTES HORS SERVICE', valeur: stats.horsService, variante: 'danger' },
        ]}
      />

      {locauxParBatiment.map(({ batiment, items }) => (
        <div key={batiment} className="section-batiment">
          <div className="section-batiment__entete">
            <h2>BÂTIMENT // {batiment}</h2>
            <span className="badge">{items.length} LOCAL(AUX)</span>
          </div>

          <ul className="liste-cartes">
            {items.map((local) => {
              const info = statsLocal(local.id);
              const alerte = info.hs > 0;
              const vide = info.total === 0;

              return (
                <li key={local.id} className={`carte ${alerte ? 'carte--danger' : ''}`}>
                  <Link to={`/locaux/${local.id}/postes`}>
                    <div className="carte__haut">
                      <span className="carte__meta">SECTEUR // {local.batiment}</span>
                      <span className={`badge ${vide ? '' : alerte ? 'badge--danger' : 'badge--succes'}`}>
                        {vide ? 'AUCUN POSTE' : alerte ? `${info.hs} HS` : 'OPÉRATIONNEL'}
                      </span>
                    </div>

                    <h2>{local.nom}</h2>

                    <div className="carte__jauge-bloc">
                      <div className="carte__jauge-texte">
                        <span>POSTES ACTIFS</span>
                        <span>
                          {info.enService}/{info.total} (
                          {info.pourcentage !== null ? `${info.pourcentage}%` : 'N/A'})
                        </span>
                      </div>
                      <div className="jauge-barre">
                        <div className={`jauge-barre__remplissage ${alerte ? 'jauge-barre__remplissage--danger' : ''}`} style={{ width: `${info.pourcentage ?? 0}%` }}/>
                      </div>
                    </div>

                    <div className="carte__pied">
                      <span>INSPECTER LES POSTES</span>
                      <span>→</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}