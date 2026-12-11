export const filtrarBusca = (pokemons, busca) => {
    if (!busca){
        return pokemons;
    }
    const texto = busca.toLowerCase();
    return  pokemons.filter((pokemon) => 
        pokemon.nome.includes(texto) || 
    pokemon.numero === Number(busca) || 
    pokemon.habilidades.some((habilidade) => habilidade.includes(texto)));
} 

export const filtrarTipos = (pokemons, tipo) => {
    if (!tipo){
        return pokemons;
    }

    const tiposEscolhidos = Array.isArray(tipo)? tipo: [tipo];

    return pokemons.filter((pokemon) => pokemon.tipos.some((t) => tiposEscolhidos.includes(t)));
}

export const filtrarAltura = (pokemons, alturaMin, alturaMax) => {
    let resultado = pokemons;
    if (alturaMin){
        resultado = resultado.filter((pokemon) => pokemon.altura >= Number(alturaMin));
    }
    if (alturaMax){
        resultado = resultado.filter((pokemon) => pokemon.altura <= Number(alturaMax));
    }
    return resultado;    
}

export const filtrarEstagios = (pokemons, estagio) => {
    if(!estagio){
        return pokemons;
    }
    const estagiosEscolhidos = Array.isArray(estagio)? estagio: [estagio];

    return pokemons.filter((pokemon) => estagiosEscolhidos.includes(pokemon.estagio));
}

export const filtrarLideres = (pokemons, usadoPorLider) => {
    if (!usadoPorLider){
        return pokemons;
    }
    const querLideres = usadoPorLider === 'true';
    return pokemons.filter((pokemon) => pokemon.usadoPorLider === querLideres );
}