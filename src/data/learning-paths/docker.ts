import { LearningPath } from '../../types';

export const dockerPath: LearningPath = {
  id: 'docker-container-runtime-mastery',
  slug: 'docker-container-runtime-mastery',
  title: 'Docker & Container Runtime Mastery',
  description:
    'Linux namespaces, cgroups, BuildKit caching layers, rootless daemon security, and production multi-stage image optimization.',
  subjectSlug: 'devops-cloud-infrastructure',
  icon: 'cloud_sync',
  level: 'Intermediate',
  estimatedDuration: '2 Modules • 4 Lessons',
  modules: [
    {
      id: 'docker-mod-01',
      number: '01',
      title: 'Container Foundations & Engine Mechanics',
      description:
        'Container engine architecture, Dockerfile layer cache optimization, and multi-stage builds.',
      lessons: [
        {
          id: 'docker-1-1',
          number: '1.1',
          title: 'Container Architecture & CLI Foundations',
          description:
            'Container runtime vs virtual machine hypervisors, process isolation, and CLI lifecycle commands.',
          status: 'published',
          noteSlug: 'docker-interview-deep-dive-part-i-foundations-cli',
          readTime: '08m read',
          topics: ['docker', 'containers', 'devops'],
        },
        {
          id: 'docker-1-2',
          number: '1.2',
          title: 'Dockerfile Internals & Production Architecture Guide',
          description:
            'OverlayFS union mounts, layer immutability, build cache optimization, and signal propagation.',
          status: 'published',
          noteSlug: 'dockerfile-architecture-internals-production-guide',
          readTime: '10m read',
          topics: ['docker', 'dockerfile', 'buildkit'],
        },
        {
          id: 'docker-1-3',
          number: '1.3',
          title: 'Optimizing Images: From Naive to Production',
          description:
            'Multi-stage builds, distroless runtimes, non-root user execution, and trimming image sizes by 90%.',
          status: 'published',
          noteSlug: 'dockerfile-deep-dive-from-naive-to-production',
          readTime: '09m read',
          topics: ['docker', 'performance', 'security'],
        },
      ],
    },
    {
      id: 'docker-mod-02',
      number: '02',
      title: 'Practical Docker, Spring Boot & Docker Compose',
      description:
        'End-to-end hands-on progression: why Docker solves environment drift, virtualization vs. containers, CLI lifecycle, OpenJDK/JShell, manual & Dockerfile Spring Boot builds, and multi-container Spring Boot + PostgreSQL with Docker Compose networks and volumes.',
      lessons: [
        {
          id: 'docker-2-1',
          number: '2.1',
          title: 'Complete Docker & Multi-Container Docker Compose Guide: From Zero to Spring Boot + PostgreSQL',
          description:
            'Zero-skips practical walkthrough from virtualization vs. containerization and core Docker CLI commands to manual/Dockerfile Spring Boot builds, docker-compose.yml orchestration, custom bridge networks, and persistent PostgreSQL volumes.',
          status: 'published',
          noteSlug: 'docker-complete-guide-containers-spring-boot-docker-compose',
          readTime: '32m read',
          topics: ['docker', 'docker-compose', 'spring-boot', 'postgresql', 'devops'],
        },
      ],
    },
  ],
};
