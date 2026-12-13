import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import DetailIncident from '../pages/DetailIncident';

vi.mock('../api/client', () => ({
  api: {
    trouverIncident: vi.fn(),
    trouverPoste: vi.fn(),
    trouverLocal: vi.fn(),
    changerStatutIncident: vi.fn(),
    assignerTechnicien: vi.fn()
  },
}));

describe('DetailIncident — Consultation et mise à jour', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.trouverIncident.mockResolvedValue({
      id: 7,
      description: 'Problème clavier',
      statut: 'OUVERT',
      priorite: 'MOYENNE',
      posteId: 10,
      technicienAssigne: 'Alex',
      dateCreation: '2026-12-12T10:00:00Z'
    });
    api.trouverPoste.mockResolvedValue({ id: 10, numero: 'PC-01', etat: 'FONCTIONNEL', localId: 1 });
    api.trouverLocal.mockResolvedValue({ id: 1, nom: 'Labo IoT', batiment: 'S' });
  });

  it('affiche les détails et permet de changer le statut', async () => {
    api.changerStatutIncident.mockResolvedValue({
      id: 7,
      description: 'Problème clavier',
      statut: 'EN_COURS',
      priorite: 'MOYENNE',
      posteId: 10,
      technicienAssigne: 'Alex',
      dateCreation: '2026-12-12T10:00:00Z'
    });

    render(
      <MemoryRouter initialEntries={['/incidents/7']}>
        <Routes>
          <Route path="/incidents/:id" element={<DetailIncident />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Problème clavier')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /EN_COURS/ }));

    await waitFor(() => {
      expect(api.changerStatutIncident).toHaveBeenCalledWith('7', 'EN_COURS');
    });
  });
});