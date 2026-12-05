import { LearningModule } from '../../../types';

export const phase8Modules: LearningModule[] = [
  // -----------------------------------------------------------------------
  // PHASE 5: CONTAINERIZATION, KUBERNETES & CLOUD-NATIVE DEPLOYMENT
  // -----------------------------------------------------------------------
  {
    id: 'sb-mod-21',
    number: '21',
    title: 'Containerization with Docker & Buildpacks',
    description:
      'Multi-stage Docker builds, layered JAR caching, Cloud-Native Buildpacks, and Docker Compose environments.',
    lessons: [
      {
        id: 'sb-21-1',
        number: '21.1',
        title: 'Containerizing Spring Boot: Multi-Stage Builds, Layertools & Cloud-Native Buildpacks',
        description:
          'Optimizing container images: extracting Spring Boot layertools JAR layers, multi-stage Docker caching, and generating container images without Dockerfiles via Cloud-Native Buildpacks.',
        status: 'published',
        noteSlug: 'spring-boot-architecture-build-packaging-deployment-interview-guide',
        readTime: '10m read',
        topics: ['docker', 'buildpacks', 'containers', 'devops'],
      },
      {
        id: 'sb-21-2',
        number: '21.2',
        title: 'Local Multi-Service Orchestration with Docker Compose',
        description:
          'Orchestrating Spring Boot locally: defining docker-compose.yml for your application container, PostgreSQL, and Redis with healthcheck dependencies.',
        status: 'upcoming',
        readTime: '12m read',
        topics: ['docker-compose', 'orchestration', 'devops'],
      },
    ],
  },
  {
    id: 'sb-mod-22',
    number: '22',
    title: 'Kubernetes (K8s) Fundamentals for Spring Boot',
    description:
      'Kubernetes primitives, Actuator health probes, ConfigMaps, Secrets, and Ingress routing.',
    lessons: [
      {
        id: 'sb-22-1',
        number: '22.1',
        title: 'K8s Architecture: Pods, Deployments, ReplicaSets & Cluster Services',
        description:
          'Container orchestration primitives: Pod lifecycles, Deployments with rolling updates, ReplicaSets, and ClusterIP / NodePort / LoadBalancer service topologies.',
        status: 'upcoming',
        readTime: '14m read',
        topics: ['kubernetes', 'k8s', 'containers', 'devops'],
      },
      {
        id: 'sb-22-2',
        number: '22.2',
        title: 'ConfigMaps, Secrets, Ingress Routing & Actuator Liveness/Readiness Probes',
        description:
          'Production K8s configurations: injecting ConfigMaps & Secrets, configuring Ingress controllers, and binding Spring Boot Actuator probes to K8s livenessProbe and readinessProbe.',
        status: 'upcoming',
        readTime: '13m read',
        topics: ['kubernetes', 'configmap', 'probes', 'ingress'],
      },
    ],
  },
  {
    id: 'sb-mod-23',
    number: '23',
    title: 'CI/CD Automation Pipelines',
    description:
      'Automated verification pipelines, linting, Testcontainers integration testing, and production registry publishing.',
    lessons: [
      {
        id: 'sb-23-1',
        number: '23.1',
        title: 'Automated Delivery Pipelines: GitHub Actions, Testcontainers & Registry Publishing',
        description:
          'Building enterprise CI/CD pipelines with GitHub Actions: automated linting, unit tests, Docker-in-Docker Testcontainers execution, image building, vulnerability scanning, and container registry publishing.',
        status: 'upcoming',
        readTime: '12m read',
        topics: ['ci-cd', 'github-actions', 'devops', 'automation'],
      },
    ],
  },
];
