import { LearningPath } from '../../../types';
import { phase0Modules } from './phase-0-prerequisites';
import { phase1Modules } from './phase-1-spring-core';
import { phase2Modules } from './phase-2-spring-boot';
import { phase3Modules } from './phase-3-data-access';
import { phase4Modules } from './phase-4-production-essentials';
import { phase8Modules } from './phase-8-cloud-native';

export const springBootPath: LearningPath = {
  id: 'spring-boot-production-mastery',
  slug: 'spring-boot-production-mastery',
  title: 'Spring Boot',
  description:
    'A comprehensive, step-by-step staircase roadmap from foundational build tools and networking to Spring Framework core, Spring Boot 3 REST APIs, JPA persistence, security, testing, observability, and cloud-native deployment.',
  subjectSlug: 'backend-distributed-systems',
  icon: 'developer_mode',
  level: 'Production Scale',
  estimatedDuration: '23 Modules • 72 Lessons',
  modules: [
    ...phase0Modules,
    ...phase1Modules,
    ...phase2Modules,
    ...phase3Modules,
    ...phase4Modules,
    ...phase8Modules,
  ],
};
