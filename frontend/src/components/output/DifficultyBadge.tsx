import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { DifficultyLevel } from '@/types';

interface DifficultyBadgeProps {
  difficulty: DifficultyLevel;
}

const variantMap: Record<DifficultyLevel, 'easy' | 'moderate' | 'challenging'> = {
  Easy: 'easy',
  Moderate: 'moderate',
  Challenging: 'challenging',
};

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return <Badge variant={variantMap[difficulty]}>{difficulty}</Badge>;
}
