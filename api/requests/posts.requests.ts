import { APIRequestContext } from '@playwright/test';
import { ROUTES } from '../routes';

export interface PostParameter {
  post_id?: number;
  title?: string;
  body?: string;
  user_id?: number;
}

const postPath = (parameter: PostParameter) => ROUTES.POST_BY_ID.replace(':post_id', String(parameter['post_id']));

const toPostBody = (parameter: PostParameter) => ({
  title: parameter['title'],
  body: parameter['body'],
  userId: parameter['user_id'],
});

export const getPosts = (api: APIRequestContext) => api.get(ROUTES.POSTS);

export const getPostById = (api: APIRequestContext, parameter: PostParameter) => api.get(postPath(parameter));

export const postCreatePost = (api: APIRequestContext, parameter: PostParameter) =>
  api.post(ROUTES.POSTS, { data: toPostBody(parameter) });

export const putPost = (api: APIRequestContext, parameter: PostParameter) =>
  api.put(postPath(parameter), { data: toPostBody(parameter) });

export const deletePost = (api: APIRequestContext, parameter: PostParameter) => api.delete(postPath(parameter));
