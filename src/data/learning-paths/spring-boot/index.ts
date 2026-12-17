import { LearningPath } from '../../../types';

export const springBootPath: LearningPath = {
  id: 'spring-boot-production-mastery',
  slug: 'spring-boot-production-mastery',
  title: 'Spring Boot',
  description:
    'A focused two-module Spring Boot curriculum covering Core Spring Boot fundamentals and interview-ready Spring Boot Questions across IoC, Beans, Dependency Injection, Stereotypes, MVC controllers, and Spring Security 6.',
  subjectSlug: 'backend-distributed-systems',
  icon: 'developer_mode',
  level: 'Production Scale',
  estimatedDuration: '2 Modules • 21 Lessons',
  modules: [
    {
      id: 'sb-mod-01',
      number: '01',
      title: 'Core Spring Boot',
      description:
        'Foundational Spring Boot architecture, auto-configuration, web runtimes, data persistence, and production essentials.',
      lessons: [
        {
          id: 'sb-1-1',
          number: '1.1',
          title: 'Introduction to Spring Framework',
          noteSlug: 'spring-framework-introduction-client-server-http-servlets-spring-boot-ecosystem',
          description:
            'First-principles guide to why Spring Framework exists: Client–Server architecture, HTTP/HTTPS request–response anatomy, Core Java ServerSocket limits, Servlets & Tomcat, Spring Core vs. feature modules, Spring Boot, and JPA–Hibernate–JDBC.',
          status: 'published',
          readTime: '17m read',
          topics: ['spring-boot', 'spring-framework', 'java', 'servlets', 'http', 'hibernate'],
        },
        {
          id: 'sb-1-2',
          number: '1.2',
          title: 'Your First Spring Boot App',
          noteSlug: 'first-spring-boot-app-spring-initializr-hello-world',
          description:
            'Hands-on walkthrough building a Spring Boot Hello World app with start.spring.io—covering DNS, IP, ports (80/443/8080), reverse proxies, localhost (127.0.0.1), Spring Initializr options, embedded Tomcat, @RestController, @GetMapping, and server.port=9090.',
          status: 'published',
          readTime: '12m read',
          topics: ['spring-boot', 'spring-framework', 'java', 'spring-initializr', 'rest-api', 'tomcat'],
        },
        {
          id: 'sb-1-3',
          number: '1.3',
          title: 'Maven & pom.xml',
          noteSlug: 'maven-architecture-jar-dependencies-pom-xml-spring-boot',
          description:
            'Deep dive into Apache Maven and Spring Boot project structure—covering JARs, Library vs. Application JARs, Classpath, folder layout, target/ bytecode, pom.xml (GAV, properties, dependencies, scope), transitive dependencies, and Super POM inheritance.',
          status: 'published',
          readTime: '12m read',
          topics: ['spring-boot', 'java', 'maven', 'dependency-management', 'pom-xml', 'jar'],
        },
        {
          id: 'sb-1-4',
          number: '1.4',
          title: 'Dependency Injection & IoC',
          noteSlug: 'dependency-injection-and-inversion-of-control-core-java',
          description:
            'Core Java deep dive into Tight Coupling vs. Loose Coupling (OrderService & NotificationService), SOLID (SRP & OCP), Constructor/Setter DI, unit testing with FakeEmailService, Control Inversion, and Spring IoC Container Beans.',
          status: 'published',
          readTime: '12m read',
          topics: ['spring-boot', 'spring-core', 'java', 'dependency-injection', 'ioc', 'solid-principles'],
        },
        {
          id: 'sb-1-5',
          number: '1.5',
          title: 'Spring Core, ApplicationContext & Beans',
          noteSlug: 'spring-core-applicationcontext-beandefinition-autowired-primary-qualifier',
          description:
            'Real Spring Core walkthrough using spring-context—covering Reflection Class<T>, AnnotationConfigApplicationContext, @Configuration, @ComponentScan, @Component, @Autowired (Constructor/Setter/Field), the 7 BeanDefinition & startup steps, @Primary vs. @Qualifier, and @Component boundaries.',
          status: 'published',
          readTime: '14m read',
          topics: ['spring-boot', 'spring-core', 'java', 'ioc', 'beans', 'application-context'],
        },
      ],
    },
    {
      id: 'sb-mod-02',
      number: '02',
      title: 'Spring Boot Questions',
      description:
        'Targeted Spring Boot and Spring Security 6 tutorials & interview deep dives: IoC, Beans, Autowiring, Dependency Injection variants, @Component vs. @Service vs. @Repository vs. @RestController, @RestController vs. @Controller, Form/Session/Basic Auth, CSRF, JWT, RBAC Authorization, and OAuth 2.0.',
      lessons: [
        {
          id: 'sb-2-1',
          number: '2.1',
          title: 'IoC Container, ApplicationContext, @SpringBootApplication & All Dependency Injection Types',
          noteSlug: 'spring-boot-ioc-applicationcontext-componentscan-and-all-dependency-injection-types',
          description:
            'Hands-on walkthrough of IoC Container vs. ApplicationContext, @Component & Beans, @SpringBootApplication internals, base-package scanning failures (Car & Dog), NullPointerException vs. singleton reuse, and all 4 Dependency Injection types.',
          status: 'published',
          readTime: '14m read',
          topics: ['spring-boot', 'spring-core', 'ioc', 'dependency-injection', 'application-context'],
        },
        {
          id: 'sb-2-2',
          number: '2.2',
          title: 'Inversion of Control (IoC), Spring Beans & @Autowired Proven with hashCode()',
          noteSlug: 'spring-boot-ioc-container-beans-autowiring-hashcode-proof',
          description:
            'Hands-on proof of Spring Boot IoC, Bean registration (@RestController, @Component, @Service), and @Autowired injection using StudentController, StudentService, Student, and Object.hashCode() verification in Postman.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-core', 'ioc', 'beans', 'autowired', 'dependency-injection'],
        },
        {
          id: 'sb-2-3',
          number: '2.3',
          title: '@RestController vs. @Service vs. @Component vs. @Repository in Spring Boot',
          noteSlug: 'spring-boot-restcontroller-service-component-repository-comparison',
          description:
            'How all four stereotypes alias @Component to create Beans, why @RestController fails with 404 when swapped for @Component, why @Service and @Component are interchangeable, and how @Repository translates persistence exceptions into DataAccessException.',
          status: 'published',
          readTime: '07m read',
          topics: ['spring-boot', 'spring-core', 'annotations', 'component', 'rest-controllers', 'interview-guide'],
        },
        {
          id: 'sb-2-4',
          number: '2.4',
          title: 'Difference Between @RestController and @Controller in Spring Boot',
          noteSlug: 'spring-boot-restcontroller-vs-controller-explained',
          description:
            'Debunking the JSON vs. HTML misconception, ViewResolver resolution with Thymeleaf (rahul.html), returning JSON from @Controller via MappingJackson2JsonView and ModelAndView, and how @RestController combines @Controller + @ResponseBody.',
          status: 'published',
          readTime: '07m read',
          topics: ['rest-controllers', 'spring-mvc', 'rest-api', 'spring-boot', 'interview-guide', 'architecture'],
        },
        {
          id: 'sb-2-5',
          number: '2.5',
          title: 'Why Spring Security? The Missing Security Layer & Runtime Access Control',
          noteSlug: 'spring-security-6-introduction-missing-security-layer-runtime-access-control',
          description:
            'Why clean APIs without a security layer leave banking, e-commerce, and fintech apps exposed, what Spring Security handles beyond login/logout, runtime access control across Admin, Privileged, Normal, and Unauthenticated users, and the Spring Security 6 roadmap.',
          status: 'published',
          readTime: '04m read',
          topics: ['spring-security', 'spring-security-6', 'security', 'authentication', 'authorization'],
        },
        {
          id: 'sb-2-6',
          number: '2.6',
          title: 'Form & Session Authentication Explained',
          noteSlug: 'spring-security-6-form-and-session-authentication-explained',
          description:
            'How adding spring-boot-starter-security triggers form login, JSESSIONID cookie mechanics across browsers and /logout, application.properties credentials, and internal execution across SecurityFilterChain, ProviderManager, DaoAuthenticationProvider, and Tomcat HttpSession.',
          status: 'published',
          readTime: '10m read',
          topics: ['spring-security', 'spring-security-6', 'form-authentication', 'session-authentication', 'jsessionid'],
        },
        {
          id: 'sb-2-7',
          number: '2.7',
          title: 'Basic Authentication Explained: SecurityConfig, MySQL & BCryptPasswordEncoder',
          noteSlug: 'spring-security-6-basic-authentication-securityconfig-mysql-bcrypt',
          description:
            'Overriding form login with SecurityConfig (@EnableWebSecurity, SecurityFilterChain), Authorization: Basic Base64 headers in Postman, requestMatchers().permitAll(), migrating credentials to MySQL via UserDetailsService and BCryptPasswordEncoder, and tracing BasicAuthenticationFilter through DaoAuthenticationProvider.',
          status: 'published',
          readTime: '09m read',
          topics: ['spring-security', 'spring-security-6', 'basic-authentication', 'userdetailsservice', 'bcrypt', 'mysql'],
        },
        {
          id: 'sb-2-8',
          number: '2.8',
          title: 'CSRF Attack & CSRF Token Protection Explained',
          noteSlug: 'spring-security-6-csrf-attack-and-csrf-token-protection',
          description:
            'How Cross-Site Request Forgery exploits JSESSIONID cookies, replicating GET vs. POST (/bank/debit) attacks locally, exposing CsrfToken via /csrf and X-CSRF-TOKEN in Postman, and hidden _csrf form fields on /logout.',
          status: 'published',
          readTime: '09m read',
          topics: ['spring-security', 'spring-security-6', 'csrf', 'csrf-token', 'web-security', 'jsessionid'],
        },
        {
          id: 'sb-2-9',
          number: '2.9',
          title: 'JWT (JSON Web Token) Authentication in Spring Security 6',
          noteSlug: 'spring-security-6-jwt-json-web-token-authentication',
          description:
            'Stateless JWT authentication from first principles: header.payload.signature anatomy (Base64URL vs. secret signing), JwtService with JJWT, /users/authenticate with AuthenticationManager, JwtFilter (OncePerRequestFilter), and deleted-user revocation trade-offs.',
          status: 'published',
          readTime: '19m read',
          topics: ['spring-security', 'spring-security-6', 'jwt', 'json-web-token', 'stateless-authentication', 'onceperrequestfilter'],
        },
        {
          id: 'sb-2-10',
          number: '2.10',
          title: 'Authorization in Spring Security 6: Roles, Permissions & Method Security',
          noteSlug: 'spring-security-6-authorization-roles-permissions-method-security',
          description:
            'Implementing RBAC (ROLE_ADMIN, ROLE_STAFF, ROLE_GUEST) across UserEntity, UserService, JwtService, and JwtFilter; hasRole vs. hasAuthority; AuthorizationManager internals; @PreAuthorize / @PostAuthorize; and decoupled Role-to-Permission enums.',
          status: 'published',
          readTime: '14m read',
          topics: ['spring-security', 'spring-security-6', 'authorization', 'rbac', 'method-security', 'preauthorize'],
        },
        {
          id: 'sb-2-11',
          number: '2.11',
          title: 'OAuth 2.0 Explained from Scratch & Google Sign-In in Spring Security 6',
          noteSlug: 'spring-security-6-oauth2-explained-google-login-spring-boot',
          description:
            'End-to-end OAuth 2.0 Authorization Code flow traced live in DevTools (client_id, redirect_uri, scope, response_type=code, state, S2S token exchange), Google Cloud Console setup, and Spring Boot oauth2-client + @AuthenticationPrincipal OAuth2User.',
          status: 'published',
          readTime: '12m read',
          topics: ['spring-security', 'spring-security-6', 'oauth2', 'authorization-code-flow', 'google-oauth'],
        },
        {
          id: 'sb-2-12',
          number: '2.12',
          title: 'Understanding Spring Boot and its Starters',
          noteSlug: 'spring-boot-understanding-spring-boot-and-starters',
          description:
            'How Spring Boot starter dependencies simplify pom.xml with compatible library clusters (starter-web, starter-test, starter-data-jpa), inspecting mvn dependency:tree, and dissecting spring-boot-starter-web (SpringApplication, ObjectMapper, Tomcat, @RestController, DispatcherServlet).',
          status: 'published',
          readTime: '05m read',
          topics: ['spring-boot', 'spring-boot-3', 'starters', 'maven', 'dependency-management', 'interview-guide'],
        },
        {
          id: 'sb-2-13',
          number: '2.13',
          title: 'Differences Between Spring and Spring Boot',
          noteSlug: 'spring-boot-differences-between-spring-and-spring-boot',
          description:
            'Interview breakdown of Spring vs. Spring Boot: Auto-Configuration internals (JpaRepositoriesAutoConfiguration, DataSourceAutoConfiguration, DispatcherServletAutoConfiguration, Tomcat), embedded Tomcat standalone execution, H2 in-memory DB + /h2-console, and dependency version management.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'auto-configuration', 'tomcat', 'interview-guide'],
        },
        {
          id: 'sb-2-14',
          number: '2.14',
          title: 'Understanding @SpringBootApplication: @SpringBootConfiguration, @ComponentScan & @EnableAutoConfiguration',
          noteSlug: 'spring-boot-annotation-springbootapplication-deep-dive',
          description:
            'Splitting @SpringBootApplication into its 3 explicit annotations and proving each with live examples: @Bean declarations in main vs. EmployeeConfig, basePackages restriction vs. primary source @Bean loading, and excluding DispatcherServletAutoConfiguration.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'annotations', 'component-scan', 'auto-configuration', 'interview-guide'],
        },
        {
          id: 'sb-2-15',
          number: '2.15',
          title: 'Spring Boot Actuator Explained: Monitoring, Health Checks, Metrics & Beans',
          noteSlug: 'spring-boot-actuator-monitoring-health-metrics-beans',
          description:
            'Monitoring Spring Boot apps with spring-boot-starter-actuator: /actuator/health (show-details=always, /health/db, MySQL downtime simulation), exposing all 14 endpoints, /actuator/metrics/disk.free, and /actuator/beans.',
          status: 'published',
          readTime: '06m read',
          topics: ['spring-boot', 'spring-boot-3', 'actuator', 'observability', 'monitoring', 'health-checks', 'interview-guide'],
        },
        {
          id: 'sb-2-16',
          number: '2.16',
          title: 'Global Exception Handling in Spring Boot (@RestControllerAdvice & @ExceptionHandler)',
          noteSlug: 'spring-boot-global-exception-handling-restcontrolleradvice-exceptionhandler',
          description:
            'From opaque 500 Internal Server Errors and duplicated try-catch blocks across ArithmeticException, NullPointerException, and custom checked TestException to centralized @RestControllerAdvice + @ExceptionHandler responses.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-boot-3', 'exception-handling', 'rest-controller-advice', 'exception-handler', 'interview-guide'],
        },
        {
          id: 'sb-2-17',
          number: '2.17',
          title: 'Project Lombok in Java: Removing Boilerplate at Compile Time',
          noteSlug: 'java-lombok-boilerplate-annotations',
          description:
            'Why IDE-generated getters, setters, and constructors still clutter classes, adding Lombok in pom.xml, proving compile-time generation in target/classes, and using @AllArgsConstructor, @NoArgsConstructor, @Getter, @Setter, @EqualsAndHashCode, @ToString, and @Data.',
          status: 'published',
          readTime: '05m read',
          topics: ['java', 'java-core', 'lombok', 'maven', 'pom-xml', 'annotations', 'interview-guide'],
        },
        {
          id: 'sb-2-18',
          number: '2.18',
          title: 'Spring Bean Scopes Explained: Singleton vs. Prototype with Eager & Lazy Lifecycle',
          noteSlug: 'spring-boot-bean-scopes-singleton-and-prototype',
          description:
            'Hands-on walkthrough of @Scope("singleton") and @Scope("prototype") using constructor hashCodes and Postman APIs—covering eager startup reuse, restarts, prototype injection into singleton controllers, and lazy per-request controller creation.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'beans', 'bean-scope', 'singleton', 'prototype', 'interview-guide'],
        },
        {
          id: 'sb-2-19',
          number: '2.19',
          title: 'Environment Properties & Spring Profiles (@Profile, Fallback & Priority)',
          noteSlug: 'spring-boot-environment-properties-and-profiles',
          description:
            'Configuring application.properties across dev/test/prod, external override vs. internal JAR fallback, Spring Profiles priority ordering, dynamic -Dspring.profiles.active VM arguments, and @Profile conditional bean creation.',
          status: 'published',
          readTime: '06m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'profiles', 'configuration', 'annotations', 'interview-guide'],
        },
        {
          id: 'sb-2-20',
          number: '2.20',
          title: 'application.properties vs. application.yml in Spring Boot',
          noteSlug: 'spring-boot-application-properties-vs-application-yml',
          description:
            'Why teams prefer application.yml over application.properties—hierarchical indentation, duplicate-key protection, multi-document --- profile files with spring.config.activate.on-profile, and default fallback behavior.',
          status: 'published',
          readTime: '04m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'yaml', 'profiles', 'configuration', 'interview-guide'],
        },
        {
          id: 'sb-2-21',
          number: '2.21',
          title: 'Custom Environment Properties in Spring Boot (@Value, @ConfigurationProperties & Environment)',
          noteSlug: 'spring-boot-custom-properties-value-configurationproperties-environment',
          description:
            'Defining custom feature.2fa.enabled and provider properties per environment and comparing all three access patterns—@Value placeholders, @ConfigurationProperties POJO binding, and Environment.getProperty().',
          status: 'published',
          readTime: '05m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'configuration', 'annotations', 'profiles', 'interview-guide'],
        },
        {
          id: 'sb-2-22',
          number: '2.22',
          title: 'JDBC vs. Hibernate vs. JPA vs. Spring Data JPA in Spring Boot',
          noteSlug: 'spring-boot-jdbc-hibernate-jpa-spring-data-jpa',
          description:
            'Hands-on comparison executing the same Employee lookup four ways—JdbcTemplate, Hibernate SessionFactory ORM, JPA EntityManager specification, and Spring Data JPA derived queries—and how each layer delegates down.',
          status: 'published',
          readTime: '08m read',
          topics: ['spring-boot', 'spring-boot-3', 'jdbc', 'hibernate', 'jpa', 'spring-data-jpa', 'orm', 'interview-guide'],
        },
        {
          id: 'sb-2-23',
          number: '2.23',
          title: 'Understanding @Transactional in Spring Boot: ACID, Rollbacks & Multi-Query Atomicity',
          noteSlug: 'spring-boot-transactional-acid-and-rollback',
          description:
            'Bank transfer walkthrough proving why JPA per-query transactions break consistency when credit() fails after debit(), SQL START TRANSACTION ... COMMIT across two sessions, and fixing multi-step workflows with @Transactional.',
          status: 'published',
          readTime: '07m read',
          topics: ['spring-boot', 'spring-boot-3', 'spring-core', 'transactional', 'acid', 'jpa', 'database', 'interview-guide'],
        },
        {
          id: 'sb-2-24',
          number: '2.24',
          title: 'Lazy vs. Eager Loading in Spring Boot: Intuition, Proxies, Pitfalls & Use Cases',
          noteSlug: 'spring-boot-lazy-vs-eager-loading',
          description:
            'Intuition and mechanics behind JPA FetchType.LAZY vs. EAGER—Hibernate proxies, generated SQL, default fetch types, solving LazyInitializationException and N+1 with JOIN FETCH/@EntityGraph, plus Bean @Lazy comparison.',
          status: 'published',
          readTime: '07m read',
          topics: ['spring-boot', 'spring-boot-3', 'hibernate', 'jpa', 'spring-data-jpa', 'performance', 'database', 'interview-guide'],
        },
      ],
    },
  ],
};
