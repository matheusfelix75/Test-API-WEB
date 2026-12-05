import { APIRequestContext } from '@playwright/test';
import { ROUTES } from '../routes';

export interface PokemonParameter {
  name?: string;
}

export const getPokemonByName = (api: APIRequestContext, parameter: PokemonParameter) =>
  api.get(ROUTES.POKEMON_BY_NAME.replace(':name', String(parameter['name'])));
