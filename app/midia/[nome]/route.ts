import { entrega } from '@/lib/midias';
export const GET = async (q: Request, { params }: { params: Promise<{ nome: string }> }) => entrega((await params).nome, q.headers.get('range'));
