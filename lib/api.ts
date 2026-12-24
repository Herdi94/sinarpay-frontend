const API_URL =
  process.env.BASE_API_URL ||
  'http://127.0.0.1:3000';

export async function api(
  endpoint: string,
  options: RequestInit = {},
) {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('accessToken')
      : null;

  console.log('API REQUEST:', {
    url: `${API_URL}${endpoint}`,
    method: options.method || 'GET',
    body: options.body,
  });

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,

      headers: {
        'Content-Type':
          'application/json',

        ...(token
          ? {
              Authorization:
                `Bearer ${token}`,
            }
          : {}),

        ...options.headers,
      },
    },
  );

  console.log(
    'API STATUS:',
    response.status,
  );

  const data = await response.json();

  console.log(
    'API RESPONSE:',
    data,
  );

  if (!response.ok) {
    throw new Error(
      Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message ||
            'Request failed',
    );
  }

  return data;
}