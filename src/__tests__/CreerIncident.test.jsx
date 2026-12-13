import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import CreerIncident from '../pages/CreerIncident';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../api/client', () => ({
  api: {
    listerLocaux: vi.fn(),
    listerPostes: vi.fn(),
    creerIncident: vi.fn()
  },
}));

describe('CreerIncident — Sélection en cascade', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listerLocaux.mockResolvedValue([
      { id: 10, nom: 'Labo Réseau', batiment: 'Secteur B' },
      { id: 11, nom: 'Labo IoT', batiment: 'Secteur A' }
    ]);
  });

  it('active progressivement Local puis Poste et soumet le formulaire', async () => {
    api.listerPostes.mockResolvedValue([
      { id: 101, numero: 'PC-01', etat: 'FONCTIONNEL', localId: 11 }
    ]);
    api.creerIncident.mockResolvedValue({ id: 55 });

    render(
      <MemoryRouter>
        <CreerIncident />
      </MemoryRouter>
    );

    const selectBatiment = await screen.findByLabelText(/Bâtiment/i);
    const selectLocal = screen.getByLabelText(/^Local/i);
    const selectPoste = screen.getByLabelText(/Poste concerné/i);

    await waitFor(() => {
      expect(selectBatiment.options.length).toBe(3);
    });

    expect(selectLocal.disabled).toBe(true);
    expect(selectPoste.disabled).toBe(true);

    fireEvent.change(selectBatiment, { target: { value: 'Secteur A' } });
    expect(selectLocal.disabled).toBe(false);

    fireEvent.change(selectLocal, { target: { value: '11' } });
    await waitFor(() => expect(selectPoste.disabled).toBe(false));

    fireEvent.change(selectPoste, { target: { value: '101' } });
    fireEvent.change(screen.getByLabelText(/Description du problème/i), {target: { value: 'Écran noir' }});
    fireEvent.click(screen.getByRole('button', { name: /Signaler l’incident/i }));

    await waitFor(() => {
      expect(api.creerIncident).toHaveBeenCalledWith({
        description: 'Écran noir',
        priorite: 'MOYENNE',
        posteId: 101,
        technicienAssigne: null
      });
      expect(mockNavigate).toHaveBeenCalledWith('/incidents/55');
    });
  });
});