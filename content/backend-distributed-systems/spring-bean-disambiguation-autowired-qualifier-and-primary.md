---
title: "Bean Disambiguation: @Autowired, @Qualifier & @Primary Resolution"
slug: spring-bean-disambiguation-autowired-qualifier-and-primary
subject: backend-distributed-systems
abstract: Solve NoUniqueBeanDefinitionException cleanly in Spring Boot 3. Trace Spring's 4-step bean matching order, compare @Primary vs. @Qualifier, create type-safe custom qualifiers, and inject List<T> and Map<String, T> for Strategy Pattern routing.
tags:
  - spring-core
  - autowired
  - qualifier
  - primary
  - spring-boot-3
  - architecture
  - java
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 10m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 5.1](/notes/spring-annotation-configuration-bean-and-component-scanning), we registered beans with `@Service`, `@ComponentScan`, and `@Bean`. Now imagine your payment architecture grows: you implement **two** classes for the same `PaymentGateway` interface—`StripePaymentGateway` and `PayPalPaymentGateway`.

Look at what happens when `OrderService` asks Spring for a `PaymentGateway` in its constructor:

```java
@Service
public class OrderService {
    private final PaymentGateway paymentGateway;

    public OrderService(PaymentGateway paymentGateway) {
        this.paymentGateway = paymentGateway;
    }
}
```

The moment you start your app, Spring crashes before a single request arrives:

```text
NoUniqueBeanDefinitionException: No qualifying bean of type 'PaymentGateway' available:
expected single matching bean but found 2: payPalPaymentGateway,stripePaymentGateway
```

Why did it crash? Because Spring resolves autowiring **by type first**—and when two beans match `PaymentGateway`, Spring refuses to guess randomly!

Let's walk through Spring's exact resolution order, see how **`@Primary`** and **`@Qualifier`** solve ambiguity cleanly, build type-safe custom qualifiers, and see how injecting a **`List<T>`** or **`Map<String, T>`** turns multiple beans into a clean Strategy Pattern.

---

## 01. How Spring Picks a Bean (The 4-Step Resolution Pipeline)

Whenever Spring wires a dependency (constructor parameter, setter, or `@Bean` parameter), it follows this exact decision order:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Spring's 4-Step Autowiring Resolution Order                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Step 1: Match by TYPE (e.g., PaymentGateway)                          │
│     ├── 0 beans found?  ──▶ Crashes (NoSuchBeanDefinitionException)     │
│     │                       unless Optional<T> / @Autowired(required=false)│
│     ├── 1 bean found?   ──▶ Injects immediately! ✅                     │
│     └── 2+ beans found? ──▶ Moves to Step 2...                          │
│                                                                         │
│   Step 2: Check @Qualifier("...")                                       │
│     └── Present? Exact matching bean wins immediately! ✅               │
│                                                                         │
│   Step 3: Check @Primary                                                │
│     └── Exactly one candidate marked @Primary? That default wins! ✅    │
│                                                                         │
│   Step 4: Fallback — Match by Parameter / Field Name                    │
│     └── Parameter named "payPalPaymentGateway"? Matches that bean name. │
│     └── Still ambiguous? Crashes with NoUniqueBeanDefinitionException!  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Notice that **Step 2 (`@Qualifier`) always beats Step 3 (`@Primary`)**, and you should **never rely silently on Step 4 (parameter naming)**—renaming a parameter during refactoring could silently flip your payment provider from Stripe to PayPal!

---

## 02. `@Primary` vs. `@Qualifier` (Setting Defaults vs. Overrides)

### 1. `@Primary` — Pick One Global Default

Suppose 90% of your services should use **Stripe** by default, while only one subscription service needs **PayPal**. Put `@Primary` on `StripePaymentGateway`:

```java
@Component
@Primary // Default candidate whenever nobody specifies @Qualifier
public class StripePaymentGateway implements PaymentGateway { ... }

@Component
public class PayPalPaymentGateway implements PaymentGateway { ... }
```

Now plain `OrderService(PaymentGateway paymentGateway)` compiles and boots cleanly—every generic injection point automatically receives `StripePaymentGateway` without scattering string annotations across your codebase!

### 2. `@Qualifier` — Override for One Specific Service

Now look at `SubscriptionService`, which specifically needs PayPal *even though Stripe is `@Primary`*:

```java
@Service
public class SubscriptionService {

    private final PaymentGateway paymentGateway;

    // @Qualifier overrides @Primary right on the constructor parameter!
    public SubscriptionService(@Qualifier("payPalPaymentGateway") PaymentGateway paymentGateway) {
        this.paymentGateway = paymentGateway;
    }
}
```

### Bonus: Custom Type-Safe Qualifier Annotations (Zero Typos!)

What is the one annoying flaw with `@Qualifier("payPalPaymentGateway")`? It is a raw `String`! If someone renames `PayPalPaymentGateway` or types `"paypalGateway"` with lowercase `p`, the compiler stays quiet until startup blows up.

You can wrap `@Qualifier` inside your own custom annotation so Java checks it at **compile time**:

```java
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Qualifier
public @interface PayPal {}
```

Apply `@PayPal` on both the bean and the injection site:

```java
@Component
@PayPal
public class PayPalPaymentGateway implements PaymentGateway { ... }

@Service
public class SubscriptionService {
    public SubscriptionService(@PayPal PaymentGateway paymentGateway) { ... }
}
```

Zero magic strings, instant IDE autocomplete, and refactor-safe!

:::callout{type="warning" title="Lombok @RequiredArgsConstructor + @Qualifier Gotcha"}
Remember `@RequiredArgsConstructor` from Lesson 3.2? If you write `@Qualifier("payPal")` on a `private final PaymentGateway gateway;` field, **Lombok does NOT copy `@Qualifier` onto the generated constructor parameter by default!** Either write the constructor explicitly for disambiguated classes, or add `lombok.copyableAnnotations += org.springframework.beans.factory.annotation.Qualifier` to `lombok.config`.
:::

:::solution{title="Checkpoint: What happens if you put @Primary on BOTH StripePaymentGateway and PayPalPaymentGateway?"}
Spring still crashes with `NoUniqueBeanDefinitionException` (`more than one 'primary' bean found among candidates`)! At most **one** candidate per type can wear `@Primary` unless disambiguated explicitly with `@Qualifier`.
:::

---

## 03. When You Actually Want *ALL* Beans (`List<T>` & `Map<String, T>`)

Wait—what if you don't want to pick just one implementation at startup?
Consider two super common production cases:
1. **Broadcast pipeline (`List<NotificationChannel>`):** Send an order alert through **every** active notifier (`EmailChannel`, `SmsChannel`, `SlackChannel`).
2. **Dynamic Strategy routing (`Map<String, PaymentGateway>`):** Let the customer's checkout request pass `"provider": "paypal"` or `"stripe"` at runtime and look up the right gateway in O(1)!

Spring supports **collection & map injection natively**—zero `NoUniqueBeanDefinitionException`:

```java
@Service
public class NotificationDispatcher {

    private final List<NotificationChannel> channels;

    // Spring injects ALL beans implementing NotificationChannel, sorted by @Order!
    public NotificationDispatcher(List<NotificationChannel> channels) {
        this.channels = channels;
    }

    public void notifyAllChannels(String message) {
        for (NotificationChannel channel : channels) {
            channel.send(message);
        }
    }
}
```

*(Tip: Annotate implementations with `@Order(1)`, `@Order(2)` if the sequence in `List<NotificationChannel>` matters!)*

And for dynamic runtime routing without `if/else` chains:

```java
@Component("stripe")
public class StripePaymentGateway implements PaymentGateway { ... }

@Component("paypal")
public class PayPalPaymentGateway implements PaymentGateway { ... }

@Service
public class PaymentRouter {

    private final Map<String, PaymentGateway> gateways;

    // Keys are bean names ("stripe", "paypal"), values are the singleton beans!
    public PaymentRouter(Map<String, PaymentGateway> gateways) {
        this.gateways = gateways;
    }

    public ChargeResult routePayment(String provider, String customerId, BigDecimal amount) {
        PaymentGateway gateway = gateways.get(provider);
        if (gateway == null) {
            throw new IllegalArgumentException("Unsupported provider: " + provider);
        }
        return gateway.charge(customerId, amount);
    }
}
```

Notice how cleanly OOP polymorphism (`Java Core 1.10`) + Spring DI combine here: adding Apple Pay tomorrow means adding one `@Component("applepay")` class—**zero edits inside `PaymentRouter`!**

### Handling Optional Missing Beans (`Optional<T>` & `ObjectProvider<T>`)

If a single dependency might genuinely have **zero** matching beans enabled (e.g., an optional feature toggled off), wrap the constructor parameter in **`Optional<MetricsReporter>`** (or `ObjectProvider<MetricsReporter>`) instead of crashing with `NoSuchBeanDefinitionException`:

```java
public OrderService(OrderRepository repo, Optional<MetricsReporter> metrics) {
    this.repo = repo;
    this.metrics = metrics;
}
```

:::solution{title="Checkpoint: In Map<String, PaymentGateway>, where do the Map keys come from?"}
The keys are the exact **bean names** registered inside Spring's `ApplicationContext` (`"stripe"` and `"paypal"` when named `@Component("stripe")`, or `"stripePaymentGateway"` by default if unnamed!).
:::

---

## 04. Quick Check

1. Put `@Primary` on `StripePaymentGateway` and `@Qualifier("payPalPaymentGateway")` on `SubscriptionService`'s parameter. Which bean does `SubscriptionService` receive?
2. How can you inject **all** implementations of `PaymentGateway` keyed by provider name without any `if/else` chain?

:::solution{title="Check Your Answers"}
1. **`PayPalPaymentGateway`**—explicit **`@Qualifier`** on an injection point always takes precedence over **`@Primary`**.
2. Inject **`Map<String, PaymentGateway>`** via constructor injection, giving each implementation a clear bean name like `@Component("stripe")` and `@Component("paypal")`.
:::

---

## 05. What Comes Next?

You have completed **Module 05: Spring Configuration Approaches** (`5.1`–`5.2`)—knowing when to scan classes vs. write `@Configuration` `@Bean` methods, how CGLIB proxies protect singletons, and how `@Primary`, `@Qualifier`, `List<T>`, and `Map<String, T>` resolve multiple beans cleanly.

So far, we have hardcoded URLs or API keys inside examples (`"http://..."`) or mentioned `@Value("${stripe.api-key}")` briefly. **How does Spring evaluate `${...}` property placeholders, run dynamic `#\{...\}` expressions (SpEL), and switch configs cleanly between `dev` and `prod` profiles?**

We explore **Module 06: Spring Expression Language (SpEL) & Environment (`@Value`, Profiles & SpEL Evaluation)** next in **Lesson 6.1**.

---

## 06. References & Official Docs

- [Spring Framework Reference — Fine-tuning Annotation-based Autowiring with Qualifiers](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-qualifiers.html)
- [Spring Framework Reference — `@Primary` and `@Fallback`](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-primary.html)
- [Spring Framework Reference — Using `@Autowired` with Collections and Maps](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`NoUniqueBeanDefinitionException`** | Startup error thrown when multiple beans match a requested type and Spring doesn't know which one to pick. |
| **`@Primary`** | Marks one bean as the default candidate when multiple beans implement the same type and no `@Qualifier` is specified. |
| **`@Qualifier`** | Explicitly selects a bean by name or custom qualifier annotation, overriding `@Primary`. |
| **Collection / Map injection** | Injecting `List<T>` or `Map<String, T>` to receive all matching beans of an interface cleanly. |
| **`Optional<T>` injection** | Allows a constructor parameter to be absent without failing startup when zero matching beans exist. |
