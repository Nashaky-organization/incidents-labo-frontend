import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListeIncidents from '../pages/ListeIncidents';

vi.mock('../api/client', () => ({
  api: {
    listerIncidents: vi.fn()
  },
}));

describe('ListeIncidents — Liste et filtres des incidents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('affiche les incidents chargés depuis l’API', async () => {
    api.listerIncidents.mockResolvedValue([
      { id: 1, description: 'Écran cassé', statut: 'OUVERT', priorite: 'HAUTE', posteId: 10 },
      { id: 2, description: 'Souris HS', statut: 'RESOLU', priorite: 'BASSE', posteId: 11 }
    ]);

    render(
      <MemoryRouter>
        <ListeIncidents />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Écran cassé')).toBeTruthy();
      expect(screen.getByText('Souris HS')).toBeTruthy();
    });
  });
});