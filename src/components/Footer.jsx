import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom"
import { api } from "../api/client";

export default function Footer(){
    const {pathname} = useLocation();
    const [estEnLigne, setEstEnLigne] = useState(true);

    useEffect(() => {
        api.listerIncidents()
            .then(() => setEstEnLigne(true))
            .catch(() => setEstEnLigne(false));
    }, [pathname])

    return(
    <footer className="pied-page">
      <span>NETWATCH // LABS TELEMETRY TERMINAL</span>
      <span className={`barre-navigation__badge-sys ${estEnLigne ? '' : 'barre-navigation__badge-sys--erreur'}`}>
        <span className="point-pulsant" />
        {estEnLigne ? 'STATUS::CONNECTED' : 'STATUS::DISCONNECTED'}
      </span>
    </footer>
    )
}