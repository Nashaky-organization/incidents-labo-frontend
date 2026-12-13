import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { api } from '../api/client';

export default function BarreNavigation() {
  const [nbActifs, setNbActifs] = useState(0);
  const [estEnLigne, setEstEnLigne] = useState(true);
  const [heure, setHeure] = useState(() => new Date().toLocaleTimeString('fr-CA'));
  const {pathname} = useLocation();

  useEffect(() => {
    const timer = setInterval(() => {
      setHeure(new Date().toLocaleTimeString('fr-CA'));
    }, 1000);
    return () => clearInterval(timer);
  }, [pathname]);

  useEffect(() => {
    api.listerIncidents()
      .then((incidents) => {
        const actifs = incidents.filter((i) => !['RESOLU', 'FERME'].includes(i.statut)).length;
        setNbActifs(actifs);
        setEstEnLigne(true);
      }).catch(() => {setEstEnLigne(false)});
  }, []);

  return (
    <header className="barre-navigation">
      <div className="barre-navigation__marque">
        <img src="/favicon.svg" alt="logo" className="barre-navigation__logo" width="28" height="28"/>

        <div className="barre-navigation__titre-bloc">
          <span className="barre-navigation__titre">NETWATCH // LABS</span>
          <span className="barre-navigation__sous-titre">SUPERVISION DES POSTES</span>
        </div>

        <span className={`barre-navigation__badge-sys ${estEnLigne ? '' : 'barre-navigation__badge-sys--erreur'}`}>
          <span className="point-pulsant" />
          {estEnLigne ? 'SYS::ONLINE' : 'SYS::OFFLINE'}
        </span>
      </div>

      <nav className="barre-navigation__liens">
        <NavLink to="/" end>
          <span className="nav-index">01.</span> Locaux
        </NavLink>
        <NavLink to="/incidents">
          <span className="nav-index">02.</span> Incidents
          {nbActifs > 0 && <span className="nav-compteur">{nbActifs}</span>}
        </NavLink>
      </nav>

      <div className="barre-navigation__droite">
        <span className="barre-navigation__horloge">{heure}</span>
        <NavLink to="/incidents/nouveau" className="bouton bouton--principal">
          + Signaler
        </NavLink>
      </div>
    </header>
  );
}