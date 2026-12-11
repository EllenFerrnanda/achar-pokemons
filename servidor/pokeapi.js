import { dicionarioTipos } from "./traducao.js";
import { pokemonLideres } from "./lideres.js";
const estagios = ['basico', 'estagio-1', 'estagio-2'];

export const buscarPokemon = async (linkDoPokemon) => {

    const response = await fetch(linkDoPokemon);
    if (!response.ok) {
        throw new Error(`Pokémon não encontrado ou erro na API (Status: ${response.status})`);
    }   
    const data = await response.json();
    const pokemonFormatado ={
        numero: data.id,
        nome: data.name,
        imagem: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${data.id}.png`,
        tipos: data.types.map((tipo) =>  dicionarioTipos[tipo.type.name]),
        habilidades: data.abilities.map((habilidade) => habilidade.ability.name),
        altura: data.height/10,
        estagio: 'estagio-1',
        usadoPorLider: pokemonLideres.includes(data.name)
    };
    return pokemonFormatado;
} 
const urlPokedex = `https://pokeapi.co/api/v2/pokedex/1/`;
export const pokemonEntries = async () => {
    const response = await fetch(urlPokedex);
    if (!response.ok) {
        throw new Error(`Problema na pokedéx: ${response.status}`);
    } 
    const data = await response.json();
    const lista = data.pokemon_entries.slice(0, 150);
    return lista;
}
export const buscarEspecie = async (linkDaEspecie) => {
    const response = await fetch(linkDaEspecie);
    if (!response.ok) {
        throw new Error (`Problema em Species: ${response.status}`);
    }
    const data = await response.json();
    const variedadePadrao = data.varieties.find((variedade) => variedade.is_default === true);
    return {
        pokemonVariedade: variedadePadrao.pokemon.url,
        evolutionChain: data.evolution_chain.url, 
        };
};

export const buscarTodosPokemon = async () => {
    const entradas = await pokemonEntries(); 
    const senhas = entradas.map(async (entrada) => {
        const especie = await buscarEspecie(entrada.pokemon_species.url);
        const pokemon = await buscarPokemon(especie.pokemonVariedade);  
        const cadeia = await buscarCadeia(especie.evolutionChain);
        const andar = encontrarAndar(cadeia, entrada.pokemon_species.name, 0);
        pokemon.estagio = estagios[andar]; 
        return pokemon; 
    });
        const pokemonReady = await Promise.all(senhas);
        return pokemonReady;
};

export const buscarCadeia = async (linkCadeia) => {
    const arvore = await fetch(linkCadeia);
    if (!arvore.ok){
        throw new Error (`Problema em Cadeia: ${arvore.status}`);
    }
    const data = await arvore.json();
    return data.chain
};

const encontrarAndar = (no, nomeProcurado, andar) => {
    if (no.species.name === nomeProcurado){
        return andar;   }
    const proximoAndar =  no.is_baby ? andar : andar + 1;
        for (const galho of no.evolves_to) {
        const resultado = encontrarAndar(galho, nomeProcurado, proximoAndar)
        if (resultado !== null){
            return resultado;
        }
    }
    return null;
};

