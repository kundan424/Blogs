---
title: "Understanding @Transactional in Spring Boot: ACID, Rollbacks & Multi-Query Atomicity"
slug: spring-boot-transactional-acid-and-rollback
subject: backend-distributed-systems
abstract: "Deep dive into Spring Boot's @Transactional annotation—starting from cashless bank transfer inconsistency, SQL Atomicity and Consistency across implicit vs. explicit START TRANSACTION ... COMMIT blocks, JPA's 4-transaction pitfall when credit() fails after debit(), and wrapping transfer() in a single atomic transaction."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - transactional
  - acid
  - jpa
  - database
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
readTime: 07m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-02"
  moduleName: "Spring Boot Questions"
  lesson: "2.23"
---

> [!NOTE]
> This lesson covers **Question 16** from our Spring Boot interview series: **the `@Transactional` annotation**. We first look at what a transaction is through a bank transfer scenario, see how SQL handles transactions under ACID, and then build a live Spring Boot wallet transfer API to watch `@Transactional` prevent data inconsistency.

## What Is a Transaction? (Person A → Person B Transfer)

Imagine **Person A** wants to send **₹100** to **Person B** in a cashless environment where both start with **₹500** in their bank accounts. Two operations must happen:
1. **Debit** ₹100 from **A**'s account (`500 → 400`).
2. **Credit** ₹100 into **B**'s account (`500 → 600`).

Now imagine our application performs Step 1 (**debit**) and then hits an error *before* Step 2 (**credit**) runs. Without transaction control:
- A's balance dropped to `400`, while B's balance stayed `500`—creating **data inconsistency**.
- To fix this, whenever Step 2 fails, Step 1 must be **rolled back** so A receives their `100` back. That all-or-nothing rollback safety is the foundation `@Transactional` is built on.

---

## How Transactions Work at the SQL / Database Level

SQL databases implement transactions around the four **ACID** properties (**Atomicity, Consistency, Isolation, Durability**). Two properties directly explain why transactions exist:

### 1. Atomicity ("All or Nothing")

Suppose a single transaction performs 100 operations. If 99 succeed and the 100th fails, **all 99 are rolled back**—the database never commits half a transaction. Either **all** operations commit or **none** do.

*(Important distinction: ACID applies at the **transaction** level, not merely across unrelated queries unless those queries share a transaction.)*

### 2. Consistency (No Intermediate Window Committed)

Even without exceptions, suppose operation 1 commits immediately and operation 100 commits a few milliseconds later. During that tiny gap, the database exposes inconsistent half-transferred balances!

With consistency, all 100 operations execute inside the transaction first **without committing changes to the database**, and then **commit together in one step** once every operation succeeds (`A = 400` and `B = 600` appear simultaneously).

---

## Implicit Single-Query Transactions vs. Explicit `START TRANSACTION`

Consider a `user_wallet` table (`id`, `name`, `balance`) with two rows: **Alex** (`id = 1`, `500`) and **Jack** (`id = 2`, `500`).

### Single Multi-Row Query (Implicit Transaction)

```sql
UPDATE user_wallet
SET balance = 1000
WHERE id IN (1, 2);
```

Even though this is **one SQL query**, SQL automatically wraps it inside an implicit transaction behind the scenes:
1. Finds row `1` and row `2`.
2. Updates Alex's row and Jack's row.
3. Commits both together. If updating Jack's row failed midway, Alex's update would roll back automatically.

### Two Separate Queries Without an Outer Transaction

Now split debit and credit into **two separate queries**:

```sql
UPDATE user_wallet SET balance = balance - 100 WHERE id = 1;
UPDATE user_wallet SET balance = balance + 100 WHERE id = 2;
```

Here, SQL creates **two independent transactions**: Query 1 runs and **commits immediately** (leaving Alex reduced while Jack hasn't been credited yet!). If Query 2 crashes or never runs, Query 1 cannot automatically roll back.

### Explicit SQL Transaction (`START TRANSACTION` ... `COMMIT`)

To wrap multiple SQL statements into a single atomic unit, use `START TRANSACTION;` and `COMMIT;`:

```sql
START TRANSACTION;
UPDATE user_wallet SET balance = balance - 100 WHERE id = 1;
UPDATE user_wallet SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

Testing across **two separate SQL sessions** (Session 1 writing, Session 2 running `SELECT * FROM user_wallet`) starting from `Alex = 900, Jack = 1100`:
- After executing the `UPDATE` for Alex (`id = 1`), Session 2 still sees **`Alex = 900`** (uncommitted!).
- After executing the `UPDATE` for Jack (`id = 2`), Session 2 still sees **`Jack = 1100`**.
- The moment Session 1 runs **`COMMIT;`**, Session 2 immediately sees **`Alex = 800`** and **`Jack = 1200`** together!

![SQL Transaction Consistency: Writer Session vs. Reader Session](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_sql-explicit-transaction-sessions.svg)

---

## Building the Wallet Transfer API in Spring Boot

Now translate that exact behavior into a Spring Boot project backed by MySQL:
- **`User` Entity** → mapped to `user_wallet` (`id`, `name`, `balance`).
- **`UserRepository`** → extends `JpaRepository<User, Long>`.
- **`UserService`** → defines `debit(userId, amount)` (`findById` → subtract balance → `save`) and `credit(userId, amount)` (`findById` → add balance → `save`), throwing an exception if the user ID does not exist.
- **`WalletService`** → `transfer(senderId, receiverId, amount)` calls `debit(...)` then `credit(...)`.
- **`WalletController`** → exposes `/wallet/transfer` taking `senderId`, `receiverId`, and `amount`, returning `"Transfer completed"` on success or `"Transfer failed: <message>"` if an exception occurs.
- *(Optional `TransactionManagerConfig` bean)* → logs whenever a transaction is **created**, **committed**, or **rolled back** (not required for `@Transactional` to work, just added so we can watch transaction boundaries in the logs!).

---

## Step 1: Running Transfer **Without** `@Transactional`

Reset both Alex (`1`) and Jack (`2`) to `1000`.

### Happy Path (`sender=1, receiver=2, amount=100`)
- Response: `"Transfer completed"`; DB shows `Alex = 900`, `Jack = 1100`.
- Look at the transaction logs: **4 separate transactions** started and committed!
  1. `findById(1)` in `debit()` → **TX 1** started & committed.
  2. `save(user)` in `debit()` → **TX 2** started & committed.
  3. `findById(2)` in `credit()` → **TX 3** started & committed.
  4. `save(user)` in `credit()` → **TX 4** started & committed.

Because Spring Data JPA wraps every repository call in its own transaction by default, 4 queries produced 4 isolated transactions.

### Failure Path (`sender=1, receiver=3` — Missing Receiver)

Now hit `/wallet/transfer` with `senderId=1`, `receiverId=3` (no row with `id=3` exists):
- Response: `"Transfer failed: No value present"`.
- Query `user_wallet` again: **Alex's balance still dropped by `100`!**

Why? **TX 1** and **TX 2** (`debit()`'s `findById` and `save`) already **committed** permanently before **TX 3** (`findById(3)` inside `credit()`) threw an exception! Because they ran in separate transactions, TX 2 never rolled back—leaving data corrupted.

---

## Step 2: Fixing It With `@Transactional`

Reset Alex to `1000` and annotate `WalletService.transfer(...)` with Spring's **`@Transactional`** (`org.springframework.transaction.annotation.Transactional`):

```java
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WalletService {

    private final UserService userService;

    public WalletService(UserService userService) {
        this.userService = userService;
    }

    @Transactional
    public void transfer(Long senderId, Long receiverId, double amount) {
        userService.debit(senderId, amount);
        userService.credit(receiverId, amount);
    }
}
```

### Re-Testing the Failure Path (`sender=1, receiver=3`)
- API returns `"Transfer failed: No value present"`.
- Check `SELECT * FROM user_wallet;` → **Alex's balance is STILL `1000`!**
- Check the logs: **only 1 transaction** started when `transfer()` began, and when `findById(3)` threw an exception inside `transfer()`, that single transaction **rolled back** cleanly!

### Re-Testing the Happy Path (`sender=1, receiver=2`)
- API returns `"Transfer completed"`, DB shows `Alex = 900`, `Jack = 1100`.
- Check the logs: **still only 1 transaction** started at `transfer()` and committed once at the end! When an active transaction already exists on `transfer()`, JPA's repository methods do **not** spin up 4 separate inner transactions—all 4 queries execute inside the single outer `transfer()` transaction.

![Without @Transactional vs. With @Transactional on Failed Transfer](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_transactional-vs-non-transactional-flow.svg)
