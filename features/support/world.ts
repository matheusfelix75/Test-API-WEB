import { setWorldConstructor, World, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { request, APIRequestContext, APIResponse } from '@playwright/test';

setDefaultTimeout(30_000);

// World = "kotak bersama" yang dipakai semua step dalam satu skenario.
export class ApiWorld extends World {
  api!: APIRequestContext;
  response!: APIResponse;
}
setWorldConstructor(ApiWorld);

Before(async function (this: ApiWorld) {
  this.api = await request.newContext({ baseURL: 'https://pokeapi.co/api/v2/' });
});

After(async function (this: ApiWorld) {
  await this.api.dispose();
});
