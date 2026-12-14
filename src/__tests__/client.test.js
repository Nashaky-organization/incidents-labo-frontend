import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api } from "../api/client";

function MockResponse({ ok = true, status = 200, jsonData = {}, jsonRejet = false} = {}){
    return {
        ok,
        status,
        json: jsonRejet ? vi.fn().mockRejectedValue(new Error('JSON invalide')): vi.fn().mockResolvedValue(jsonData)
    }
}

describe('Client API (src/api/client.js)', () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        fetchMock.mockReset();
    })

    afterEach(() => {
        vi.unstubAllGlobals();
    })

    describe('Gestion des reponses HTTP erreurs', () => {
        it('return null lorsque le serveur repond avec statut 204', async () => {
            fetchMock.mockResolvedValue(MockResponse({ ok: true, status: 204}));

            const res = await api.listerLocaux();

            expect(res).toBeNull();
        })

        it('leve une erreur avec message JSON retrun par le serv en cas d echec', async () => {
            fetchMock.mockResolvedValue(MockResponse({ok: false, status: 400, jsonData: {message: 'Donnes invalide'}}));

            await expect(api.listerIncidents()).rejects.toThrow('Donnes invalide');
        })

        it('leve erreur generique si le corps JSON ne contient pas de message', async () => {
            fetchMock.mockResolvedValue(MockResponse({ok:false, status:404, jsonData: {}}));
            await expect(api.trouverLocal(999)).rejects.toThrow('Erreur 404');
        })

        it('leve erreur generique si reponse en erreur n est pas du JSON valide', async () => {
            fetchMock.mockResolvedValue(MockResponse({ok: false, status: 500, jsonRejet: true}));
            await expect(api.listerLocaux()).rejects.toThrow('Erreur 500');
        })
    })

    describe('Endpoint Locaux', () => {
        it('lister Locaux (GET /api/locaux)', async () => {
            const locaux = [{id: 1, nom: 'S-021'}];
            fetchMock.mockResolvedValue(MockResponse({jsonData: locaux}));

            const res = await api.listerLocaux();

            expect(fetchMock).toHaveBeenCalledWith('/api/locaux', {headers: {'Content-Type': 'application/json'}});
            expect(res).toEqual(locaux);
        })

        it('trouverLocal (GET /api/locaux/:id)', async () => {
            const local = {id: 3, nom:'S-013'};
            fetchMock.mockResolvedValue(MockResponse({jsonData: local}))
            
            const res = await api.trouverLocal(3);

            expect(fetchMock).toHaveBeenCalledWith('/api/locaux/3', {headers: {'Content-Type': 'application/json'}});
            expect(res).toEqual(local);
        })

        it('obtenirStatLocal (GET /api/locaux/:id/stat)', async () => {
            const mockStats = {
                localId: 1,
                nombreIncidentsOuverts: 2,
                tempsMoyenResolutionMinutes: 30,
                postePlusSignaleId: 10,
            };

            globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(mockStats)});

            const resultat = await api.obtenirStatLocal(1);

            expect(globalThis.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/locaux/1/stat'),
                expect.objectContaining({headers: expect.objectContaining({ 'Content-Type': 'application/json' })})
            );
            expect(resultat).toEqual(mockStats);
        });
    })

    describe('Endpoints Postes', () => {
        it('listerPostes sans argument (GET /api/postes)', async () => {
            const postes = [{ id: 1, numero: 'Poste 1' }];
            fetchMock.mockResolvedValue(MockResponse({ jsonData: postes }));

            const res = await api.listerPostes();

            expect(fetchMock).toHaveBeenCalledWith('/api/postes', {headers: { 'Content-Type': 'application/json' }});
            expect(res).toEqual(postes);
        })

        it('listerPostes avec localId (GET /api/postes?localId=...)', async () => {
            const postes = [{ id: 2, numero: 'Poste 12', localId: 5 }];
            fetchMock.mockResolvedValue(MockResponse({ jsonData: postes }));

            const res = await api.listerPostes(5);

            expect(fetchMock).toHaveBeenCalledWith('/api/postes?localId=5', {headers: { 'Content-Type': 'application/json' }});
            expect(res).toEqual(postes);
        })

        it('trouverPoste (GET /api/postes/:id)', async () => {
            const poste = { id: 12, numero: 'Poste 12' };
            fetchMock.mockResolvedValue(MockResponse({ jsonData: poste }));

            const res = await api.trouverPoste(12);

            expect(fetchMock).toHaveBeenCalledWith('/api/postes/12', {headers: { 'Content-Type': 'application/json' }});
            expect(res).toEqual(poste);
        })
    });

    describe('Endpoints Incidents', () => {
        it('listerIncidents (GET /api/incidents)', async () => {
            const incidents = [{ id: 1, description: 'Ecran noir' }];
            fetchMock.mockResolvedValue(MockResponse({ jsonData: incidents }));

            const res = await api.listerIncidents();

            expect(fetchMock).toHaveBeenCalledWith('/api/incidents', {headers: { 'Content-Type': 'application/json' }});
            expect(res).toEqual(incidents);
        })

        it('trouverIncident (GET /api/incidents/:id)', async () => {
            const incident = { id: 7, description: 'Clavier défectueux' };
            fetchMock.mockResolvedValue(MockResponse({ jsonData: incident }));

            const res = await api.trouverIncident(7);

            expect(fetchMock).toHaveBeenCalledWith('/api/incidents/7', {headers: { 'Content-Type': 'application/json' }});
            expect(res).toEqual(incident);
        })

        it('creerIncident (POST /api/incidents avec le corps JSON)', async () => {
            const nouveau = { description: 'Pas de réseau', priorite: 'HAUTE', posteId: 4 };
            const cree = { id: 10, ...nouveau, statut: 'OUVERT' };
            fetchMock.mockResolvedValue(MockResponse({ status: 201, jsonData: cree }));

            const res = await api.creerIncident(nouveau);

            expect(fetchMock).toHaveBeenCalledWith('/api/incidents', {headers: { 'Content-Type': 'application/json' }, method: 'POST', body: JSON.stringify(nouveau)});
            expect(res).toEqual(cree);
        })

        it('changerStatutIncident (PATCH /api/incidents/:id/statut)', async () => {
            const update = { id: 7, statut: 'EN_COURS' };
            fetchMock.mockResolvedValue(MockResponse({ jsonData: update }));

            const res = await api.changerStatutIncident(7, 'EN_COURS');

            expect(fetchMock).toHaveBeenCalledWith('/api/incidents/7/statut', { headers: { 'Content-Type': 'application/json' }, method: 'PATCH', body: JSON.stringify({ statut: 'EN_COURS' })});
            expect(res).toEqual(update);
        })

        it('assignerTechnicien (PATCH /api/incidents/:id/assigner)', async () => {
            const assigne = { id: 7, technicien: 'Alex' };
            fetchMock.mockResolvedValue(MockResponse({ jsonData: assigne }));

            const res = await api.assignerTechnicien(7, 'Alex');

            expect(fetchMock).toHaveBeenCalledWith('/api/incidents/7/assigner', { headers: { 'Content-Type': 'application/json' }, method: 'PATCH', body: JSON.stringify({ technicien: 'Alex' })});
            expect(res).toEqual(assigne);
        })
    })
})