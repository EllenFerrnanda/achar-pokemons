import express from 'express';
import cors from 'cors';
import { buscarTodosPokemon } from './pokeapi.js';
import { filtrarBusca, filtrarTipos, filtrarAltura, filtrarEstagios, filtrarLideres } from './filtros.js';
const armazenarPokemon = await buscarTodosPokemon();
const app = express();

app.use(cors());

app.get('/api/pokemons', async (req, res) => {
    try {
        let filtrados = filtrarBusca(armazenarPokemon, req.query.nome);
        filtrados = filtrarTipos(filtrados, req.query.tipo);
        filtrados = filtrarAltura(filtrados, req.query.alturaMin, req.query.alturaMax);
        filtrados = filtrarEstagios(filtrados, req.query.estagio);
        filtrados = filtrarLideres(filtrados, req.query.usadoPorLider);

        const pagina = Number(req.query.pagina);
        const porPagina = Number(req.query.porPagina);

        const total = filtrados.length;
        const totalPaginas = Math.ceil( total / porPagina);
        const inicio = ( pagina - 1) * porPagina;
        const itensDaPagina = filtrados.slice( inicio, inicio + porPagina);

    res.json({
        itens: itensDaPagina,
        total: total,
        totalPaginas: totalPaginas,
    });
    } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar os pokémon'});
    }
});

app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});
 