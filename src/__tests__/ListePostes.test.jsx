import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListePostes from '../pages/ListePostes';

vi.mock('../api/client', () => ({
  api: {
    trouverLocal: vi.fn(),
    listerPostes: vi.fn(),
    listerIncidents: vi.fn()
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
});