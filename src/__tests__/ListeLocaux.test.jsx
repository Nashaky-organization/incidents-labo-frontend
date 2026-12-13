import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListeLocaux from '../pages/ListeLocaux';

vi.mock('../api/client', () => ({
  api: {
    listerLocaux: vi.fn(),
    listerPostes: vi.fn()
  },
}));

describe('ListeLocaux — Supervision sectorielle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listerLocaux.mockResolvedValue([
      { id: 1, nom: 'Local S1', batiment: 'S' },
      { id: 2, nom: 'Local A1', batiment: 'A' }
    ]);
    api.listerPostes.mockResolvedValue([
      { id: 10, localId: 1, etat: 'HORS_SERVICE' },
      { id: 11, localId: 1, etat: 'FONCTIONNEL' }
    ]);
  });

  it('affiche les secteurs, les jauges et filtre par bâtiment', async () => {
    render(
      <MemoryRouter>
        <ListeLocaux />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Local S1')).toBeTruthy();
      expect(screen.getByText('Local A1')).toBeTruthy();
      expect(screen.getByText('1 HS')).toBeTruthy();
      expect(screen.getByText('AUCUN POSTE')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'SECTEUR S' }));
    expect(screen.getByText('Local S1')).toBeTruthy();
    expect(screen.queryByText('Local A1')).toBeNull();
  });
});