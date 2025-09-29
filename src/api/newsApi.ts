import axios from 'axios';

const API_KEY = '262e7d72554f410cb5ab77771eef4496';
const BASE_URL = 'https://newsapi.org/v2';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// ✅ Request logging
api.interceptors.request.use(request => {
  console.log(
    `👉 [Request] ${request.method?.toUpperCase()} ${request.baseURL}${
      request.url
    }`,
    request.params || request.data || '',
  );
  return request;
});

// ✅ Response logging
api.interceptors.response.use(
  response => {
    console.log(
      `✅ [Response] ${response.status} ${response.config.url}`,
      response.data?.articles
        ? `(${response.data.articles.length} articles)`
        : '',
    );
    return response;
  },
  error => {
    if (error.response) {
      console.log(
        `❌ [Error] ${error.response.status} ${error.config?.url}`,
        error.response.data,
      );
    } else {
      console.log(`❌ [Error] ${error.message}`);
    }
    //Without return Promise.reject(error);, Axios would swallow the error and your app would never know the API failed.
    return Promise.reject(error);
  },
);

// Function to fetch news
export const fetchTopHeadlines = async (
  page: number,
  pageSize: number = 10,
) => {
  const response = await api.get('/top-headlines', {
    params: {
      country: 'us',
      page,
      pageSize,
      apiKey: API_KEY,
    },
  });
  return response.data;
};

// import axios from 'axios';
// import {
//   BASE_URL,
//   NEWS_API_KEY,
//   DEFAULT_COUNTRY,
//   PAGE_SIZE,
// } from '../constants';
// import type { NewsApiResponse } from '../types/news';

// const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

// export async function getTopHeadlines(page: number): Promise<NewsApiResponse> {
//   const params = {
//     country: DEFAULT_COUNTRY,
//     page,
//     pageSize: PAGE_SIZE,
//     apiKey: NEWS_API_KEY,
//   } as const;

//   const { data } = await api.get<NewsApiResponse>('/top-headlines', { params });
//   return data;
// }
