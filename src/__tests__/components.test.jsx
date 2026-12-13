import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import BarreNavigation from '../components/BarreNavigation';
import Footer from '../components/Footer';
import GrilleKpi from '../components/GrilleKpi';

vi.mock('../api/client', () => ({
  api: {
    listerIncidents: vi.fn()
  },
}));

describe('Composants HUD et Télémétrie', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GrilleKpi affiche les labels et valeurs', () => {
    render(
      <GrilleKpi
        items={[
          { label: 'LOCAUX ACTIFS', valeur: 4 },
          { label: 'POSTES HORS SERVICE', valeur: 2, variante: 'danger' }
        ]}
      />
    );

    expect(screen.getByText('LOCAUX ACTIFS')).toBeTruthy();
    expect(screen.getByText('4')).toBeTruthy();
    expect(screen.getByText('POSTES HORS SERVICE')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
  });

  it('Footer affiche STATUS::CONNECTED quand l’API répond', async () => {
    api.listerIncidents.mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('STATUS::CONNECTED')).toBeTruthy();
    });
  });

  it('Footer affiche STATUS::DISCONNECTED en cas d’erreur API', async () => {
    api.listerIncidents.mockRejectedValueOnce(new Error('Offline'));

    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('STATUS::DISCONNECTED')).toBeTruthy();
    });
  });

  it('BarreNavigation affiche le compteur d’incidents actifs et SYS::ONLINE', async () => {
    api.listerIncidents.mockResolvedValueOnce([
      { id: 1, statut: 'OUVERT' },
      { id: 2, statut: 'EN_COURS' },
      { id: 3, statut: 'RESOLU' }
    ]);

    render(
      <MemoryRouter>
        <BarreNavigation />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('SYS::ONLINE')).toBeTruthy();
      expect(screen.getByText('2')).toBeTruthy();
    });
  });
});