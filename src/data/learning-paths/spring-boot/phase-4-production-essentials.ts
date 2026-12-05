import { LearningModule } from '../../../types';

export const phase4Modules: LearningModule[] = [
  // -----------------------------------------------------------------------
  // PHASE 4: PRODUCTION-GRADE ESSENTIALS (SECURITY, TESTING & OBSERVABILITY)
  // -----------------------------------------------------------------------
  {
    id: 'sb-mod-18',
    number: '18',
    title: 'Spring Security 6',
    description:
      'Step-by-step Spring Security 6 mastery: why a security layer matters, internal mechanics, authentication vs. authorization, RBAC/permissions, CSRF, JWT, OAuth 2, and securing REST APIs.',
    lessons: [
      {
        id: 'sb-18-1',
        number: '18.1',
        title: 'Why Spring Security? The Missing Security Layer & Runtime Access Control',
        noteSlug: 'spring-security-6-introduction-missing-security-layer-runtime-access-control',
        description:
          'Why clean APIs without a security layer leave banking, e-commerce, and fintech apps exposed, what Spring Security handles beyond login/logout, runtime access control across Admin, Privileged, Normal, and Unauthenticated users, and the Spring Security 6 roadmap.',
        status: 'published',
        readTime: '04m read',
        topics: ['spring-security', 'spring-security-6', 'security', 'authentication', 'authorization'],
      },
      {
        id: 'sb-18-2',
        number: '18.2',
        title: 'Form & Session Authentication Explained',
        noteSlug: 'spring-security-6-form-and-session-authentication-explained',
        description:
          'How adding spring-boot-starter-security triggers form login, JSESSIONID cookie mechanics across browsers and /logout, application.properties credentials, and internal execution across SecurityFilterChain, ProviderManager, DaoAuthenticationProvider, and Tomcat HttpSession.',
        status: 'published',
        readTime: '10m read',
        topics: ['spring-security', 'spring-security-6', 'form-authentication', 'session-authentication', 'jsessionid'],
      },
      {
        id: 'sb-18-3',
        number: '18.3',
        title: 'Basic Authentication Explained: SecurityConfig, MySQL & BCryptPasswordEncoder',
        noteSlug: 'spring-security-6-basic-authentication-securityconfig-mysql-bcrypt',
        description:
          'Overriding form login with SecurityConfig (@EnableWebSecurity, SecurityFilterChain), Authorization: Basic Base64 headers in Postman, requestMatchers().permitAll(), migrating credentials to MySQL via UserDetailsService and BCryptPasswordEncoder, and tracing BasicAuthenticationFilter through DaoAuthenticationProvider.',
        status: 'published',
        readTime: '09m read',
        topics: ['spring-security', 'spring-security-6', 'basic-authentication', 'userdetailsservice', 'bcrypt', 'mysql'],
      },
      {
        id: 'sb-18-4',
        number: '18.4',
        title: 'CSRF Attack & CSRF Token Protection Explained',
        noteSlug: 'spring-security-6-csrf-attack-and-csrf-token-protection',
        description:
          'How Cross-Site Request Forgery exploits JSESSIONID cookies, replicating GET vs. POST (/bank/debit) attacks locally, exposing CsrfToken via /csrf and X-CSRF-TOKEN in Postman, and hidden _csrf form fields on /logout.',
        status: 'published',
        readTime: '09m read',
        topics: ['spring-security', 'spring-security-6', 'csrf', 'csrf-token', 'web-security', 'jsessionid'],
      },
      {
        id: 'sb-18-5',
        number: '18.5',
        title: 'JWT (JSON Web Token) Authentication in Spring Security 6',
        noteSlug: 'spring-security-6-jwt-json-web-token-authentication',
        description:
          'Stateless JWT authentication from first principles: header.payload.signature anatomy (Base64URL vs. secret signing), JwtService with JJWT, /users/authenticate with AuthenticationManager, JwtFilter (OncePerRequestFilter), and deleted-user revocation trade-offs.',
        status: 'published',
        readTime: '19m read',
        topics: ['spring-security', 'spring-security-6', 'jwt', 'json-web-token', 'stateless-authentication', 'onceperrequestfilter'],
      },
      {
        id: 'sb-18-6',
        number: '18.6',
        title: 'Authorization in Spring Security 6: Roles, Permissions & Method Security',
        noteSlug: 'spring-security-6-authorization-roles-permissions-method-security',
        description:
          'Implementing RBAC (ROLE_ADMIN, ROLE_STAFF, ROLE_GUEST) across UserEntity, UserService, JwtService, and JwtFilter; hasRole vs. hasAuthority; AuthorizationManager internals; @PreAuthorize / @PostAuthorize; and decoupled Role-to-Permission enums.',
        status: 'published',
        readTime: '14m read',
        topics: ['spring-security', 'spring-security-6', 'authorization', 'rbac', 'method-security', 'preauthorize'],
      },
      {
        id: 'sb-18-7',
        number: '18.7',
        title: 'OAuth 2.0 Explained from Scratch & Google Sign-In in Spring Security 6',
        noteSlug: 'spring-security-6-oauth2-explained-google-login-spring-boot',
        description:
          'End-to-end OAuth 2.0 Authorization Code flow traced live in DevTools (client_id, redirect_uri, scope, response_type=code, state, S2S token exchange), Google Cloud Console setup, and Spring Boot oauth2-client + @AuthenticationPrincipal OAuth2User.',
        status: 'published',
        readTime: '12m read',
        topics: ['spring-security', 'spring-security-6', 'oauth2', 'authorization-code-flow', 'google-oauth'],
      },
    ],
  },
  {
    id: 'sb-mod-19',
    number: '19',
    title: 'Testing Spring Boot Applications',
    description:
      'Testing pyramid, unit tests with Mockito, web and JPA slice tests, and containerized integration tests.',
    lessons: [
      {
        id: 'sb-19-1',
        number: '19.1',
        title: 'Unit Testing with JUnit 5 & Mockito: Strict Isolation & Stubs',
        description:
          'Fast isolated unit tests: JUnit 5 lifecycle (@Test, @ParameterizedTest), Mockito annotations (@Mock, @InjectMocks), stubbing with when(), and asserting invocations with verify().',
        status: 'upcoming',
        readTime: '10m read',
        topics: ['junit5', 'mockito', 'unit-testing'],
      },
      {
        id: 'sb-19-2',
        number: '19.2',
        title: 'Slice Testing: Web Layer (@WebMvcTest) & Persistence Layer (@DataJpaTest)',
        description:
          'Targeted slice testing: MockMvc controller assertions with @WebMvcTest, in-memory repository tests with @DataJpaTest, and TestEntityManager.',
        status: 'upcoming',
        readTime: '11m read',
        topics: ['slice-testing', 'spring-test', 'mockmvc'],
      },
      {
        id: 'sb-19-3',
        number: '19.3',
        title: 'Integration Testing with Testcontainers: Real PostgreSQL & MySQL Containers',
        description:
          'Eliminating H2 in-memory divergence: running disposable Docker database containers during maven test via Testcontainers and @DynamicPropertySource.',
        status: 'upcoming',
        readTime: '13m read',
        topics: ['testcontainers', 'docker', 'integration-testing'],
      },
    ],
  },
  {
    id: 'sb-mod-20',
    number: '20',
    title: 'Observability, Actuator & Health Checks',
    description:
      'Production metrics telemetry, custom health indicators, structured logging, and OpenAPI documentation.',
    lessons: [
      {
        id: 'sb-20-1',
        number: '20.1',
        title: 'Spring Boot Actuator Production Endpoints, Metrics & Custom HealthIndicators',
        description:
          'Exposing /actuator/health, /actuator/metrics, /actuator/info, securing actuator management ports, and authoring custom HealthIndicator classes for downstream probes.',
        status: 'upcoming',
        readTime: '10m read',
        topics: ['actuator', 'observability', 'monitoring'],
      },
      {
        id: 'sb-20-2',
        number: '20.2',
        title: 'Structured Logging with SLF4J/Logback & OpenAPI Spec Generation with Springdoc',
        description:
          'JSON-formatted logstash encoders for log aggregators, MDC correlation IDs, and automated Swagger UI generation via springdoc-openapi-starter-webmvc-ui.',
        status: 'upcoming',
        readTime: '09m read',
        topics: ['logging', 'swagger', 'openapi', 'springdoc'],
      },
    ],
  },
];
