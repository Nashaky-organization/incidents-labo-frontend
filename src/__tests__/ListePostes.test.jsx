import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListePostes from '../pages/ListePostes';

vi.mock('../api/client', () => ({
  api: {
    trouverLocal: vi.fn(),
    listerPostes: vi.fn(),
    listerIncidents: vi.fn(),
    obtenirStatLocal: vi.fn()
  },
}));

describe('ListePostes — Supervision des postes d’un local', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.trouverLocal.mockResolvedValue({ id: 1, nom: 'Labo IoT', batiment: 'S' });
    api.listerPostes.mockResolvedValue([
      { id: 10, numero: 'PC-01', etat: 'FONCTIONNEL', localId: 1 },
      { id: 11, numero: 'PC-02', etat: 'HORS_SERVICE', localId: 1 }
    ]);
    api.listerIncidents.mockResolvedValue([
      { id: 99, posteId: 11, statut: 'OUVERT', description: 'Panne réseau' }
    ]);
    api.obtenirStatLocal.mockResolvedValue({
        localId: 1,
        nombreIncidentsOuverts: 1,
        tempsMoyenResolutionMinutes: 45,
        postePlusSignaleId: 1,
    });
  });

  it('affiche les postes du local et filtre par état', async () => {
    render(
      <MemoryRouter initialEntries={['/locaux/1/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Poste PC-01/i)).toBeTruthy();
      expect(screen.getByText(/Poste PC-02/i)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /HORS SERVICE/i }));
    expect(screen.queryByText(/Poste PC-01/i)).toBeNull();
    expect(screen.getByText(/Poste PC-02/i)).toBeTruthy();
  });

  it('affiche le temps moyen de résolution et le poste le plus signalé', async () => {
    api.trouverLocal.mockResolvedValue({ id: 1, nom: 'S-021', batiment: 'S' });
    api.listerPostes.mockResolvedValue([
      { id: 1, numero: 'Poste 1', etat: 'FONCTIONNEL', localId: 1 },
      { id: 2, numero: 'Poste 2', etat: 'HORS_SERVICE', localId: 1 }
    ]);
    api.listerIncidents.mockResolvedValue([]);
    api.obtenirStatLocal.mockResolvedValue({
      localId: 1,
      nbIncidentOuvert: 2,
      tempsMoyenResolution: 45,
      postePlusSignalerId: 1,
    });

    render(
      <MemoryRouter initialEntries={['/locaux/1/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('45 min')).toBeTruthy();
    expect(screen.getAllByText(/Poste 1/).length).toBeGreaterThanOrEqual(2);
  });

  it('affiche N/A et AUCUN quand le local n’a aucun incident résolu ni poste signalé', async () => {
    api.trouverLocal.mockResolvedValue({ id: 1, nom: 'S-021', batiment: 'S' });
    api.listerPostes.mockResolvedValue([{ id: 1, numero: 'Poste 1', etat: 'FONCTIONNEL', localId: 1 }]);
    api.listerIncidents.mockResolvedValue([]);
    api.obtenirStatLocal.mockResolvedValue({
      localId: 1,
      nbIncidentOuvert: 0,
      tempsMoyenResolution: null,
      postePlusSignalerId: null,
    });

    render(
      <MemoryRouter initialEntries={['/locaux/1/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('N/A')).toBeTruthy();
    expect(screen.getByText('AUCUN')).toBeTruthy();
  });
});