import type { Metadata } from 'next';
import { CalcHub } from '@/components/calc/CalcHub';

export const metadata: Metadata = {
  title: 'Cálculo mental — treino veloz, técnicas, soroban, KenKen e memória numérica',
  description: 'Treine somas, multiplicações, divisões não inteiras, raízes e logaritmos de cabeça, com soroban, KenKen infinito e jogos de memória.',
};

export default function CalculoPage() {
  return <CalcHub />;
}
