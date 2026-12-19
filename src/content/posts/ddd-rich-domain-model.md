---
pubDatetime: 2026-12-19T15:40:00Z
title: DDD 中的充血模型
description: 从信贷系统中的授信额度讨论贫血模型与充血模型。
tags:
  - DDD
---

## 什么是 DDD

DDD（Domain-Driven Design，领域驱动设计）是 Eric Evans 在 2003 年出版的《领域驱动设计：软件核心复杂性应对之道》中提出的一套软件设计思想和方法论。书中强调领域通用语言的重要性，全面阐述了从战略设计到战术设计的方法论与实践。它的核心思想是：

**以业务领域为核心，通过对业务进行分析、抽象和建模，让软件的结构、代码和业务逻辑保持一致，从而降低复杂业务系统的开发和维护成本。**

下面我们用一套简化版信贷系统作为例子，了解一下 DDD 中充血模型的建模思想。首先，我们要了解一下什么是充血，什么是贫血。

## 贫血与充血

### 贫血模型的问题

传统的 Spring MVC + MyBatis 三层架构（Controller → Service → DAO）非常高效：先设计数据库表，生成实体类，再把业务逻辑全部写在 Service 里。但随着系统不断迭代，传统模式往往会出现典型的贫血模型（Anemic Domain Model）问题。例如，在信贷系统中，客户会有一个**授信额度，**通常指的是：金融机构在完成客户资质审核与风险评估后，授予客户（或特定合作主体/项目）在**一定有效期和业务规则下**可使用的最高借款或融资上限。在MVC开发模式中，通常会有这么一个类来承载授信额度这个实体：

```java
@Data
public class Credit {
    private BigDecimal totalAmount;
    private BigDecimal availableAmount;
    private CreditStatus status;
    private String expireDate;
}
```

这个类主要作为数据库映射载体，只有属性和 Getter/Setter，没有任何业务行为，与额度相关的所有逻辑都堆在 Service 中。这就是一个典型的贫血模型。随着系统不断迭代，针对额度可能有大量业务规则，例如 普通贷款业务需要冻结额度；随借随还业务可以分批扣减额度；还款后可以释放额度等。但是这些逻辑散落在各个 Service 中。加入某天产品经理提出一个新的需求：

> 授信到期前 30 天内，不允许客户发起新的贷款申请，但仍然允许客户正常还款。

开发者就需要在大量的 Service 中找到所有扣减额度的地方，增加授信到期的校验，维护成本有点高。

总结一下，贫血模型通常存在如下问题：

1. 业务逻辑分散：同一个规则（如额度冻结、校验）散落在多个 Service 和批量任务中；
2. 代码重复：service 层会存在大量重复逻辑（如校验授信状态、有效期以及可用额度）；
3. 业务规则容易被绕过：任意 Service 都可以直接修改数据库，没有统一入口，容易遗漏业务规则；
4. Service层耦合严重：一个类动辄几千行，SQL、HTTP、MQ 与核心业务逻辑严重耦合；
5. 业务表达能力弱：读代码时难以看出业务含义，修改一条规则需要排查大量代码，维护成本极高。

### 充血模型

面向对象编程（OOP）有三大基本特性：封装、继承和多态。封装不仅意味着将属性声明为 ​`private`​，再通过 Getter 和 Setter 对外提供访问能力，还意味着将数据以及操作这些数据的行为封装在一起，隐藏内部实现细节，控制外部对对象状态的修改。回到授信额度的例子中，我们先抛开数据库表结构，站在业务的角度思考，授信额度具有哪些属性和行为？

**属性**

- 授信总额度
- 可用额度
- 冻结额度
- 已使用额度
- 授信状态
- 授信有效期

**行为**

- 冻结额度
- 扣减额度
- 解冻额度
- 恢复额度

额度的业务逻辑可以表述为：

```mermaid
flowchart LR
    A[可用额度] -->|提交申请 · 冻结| B[冻结额度]
    B -->|审批拒绝 · 解冻| A
    B -->|放款成功 · 扣减| C[已使用额度]
    C -->|归还本金 · 恢复| A
    class A success
    class B pending
    class C info
```

通过上述业务分析，我们还可以发现一些始终需要满足的业务规则。

- 可用额度、冻结额度、已使用额度均不能小于 0。
- 冻结金额不能超过可用额度。
- 解冻金额不能超过冻结额度。
- 扣减金额不能超过冻结额度。
- 恢复金额不能超过已使用额度。
- 授信总额度 = 可用额度 + 冻结额度 + 已使用额度。

在 DDD 中，这些在领域对象的合法状态下必须始终成立的约束被称为​**业务不变量（Invariant）**​。

接下来，我们尝试对 ​`Credit`​ 进行重新设计，将上述业务行为和业务规则封装到对象内部。

```java
@Getter
public class Credit {

    // 授信编号
    private String creditId;

    // 授信总额度
    private BigDecimal totalAmount;

    // 可用额度
    private BigDecimal availableAmount;

    // 冻结额度
    private BigDecimal frozenAmount;

    // 已使用额度
    private BigDecimal usedAmount;

    // 授信状态
    private CreditStatus status;

    // 授信有效期
    private LocalDate expireDate;

    /**
     * 冻结额度
     */
    public void freeze(BigDecimal amount, LocalDate today) {

        checkAmount(amount);

        if (status != CreditStatus.ACTIVE) {
            throw new BizException("授信状态异常");
        }

        if (expireDate.isBefore(today)) {
            throw new BizException("授信已过期");
        }

        if (availableAmount.compareTo(amount) < 0) {
            throw new BizException("可用额度不足");
        }

        this.availableAmount = availableAmount.subtract(amount);
        this.frozenAmount = frozenAmount.add(amount);
    }

    /**
     * 解冻额度
     */
    public void unfreeze(BigDecimal amount) {

        checkAmount(amount);

        if (frozenAmount.compareTo(amount) < 0) {
            throw new BizException("冻结额度不足");
        }

        this.frozenAmount = frozenAmount.subtract(amount);
        this.availableAmount = availableAmount.add(amount);
    }

    /**
     * 放款成功，扣减冻结额度
     */
    public void deduct(BigDecimal amount) {

        checkAmount(amount);

        if (frozenAmount.compareTo(amount) < 0) {
            throw new BizException("冻结额度不足");
        }

        this.frozenAmount = frozenAmount.subtract(amount);
        this.usedAmount = usedAmount.add(amount);
    }

    /**
     * 客户还款，恢复可用额度
     */
    public void restore(BigDecimal amount) {

        checkAmount(amount);

        if (usedAmount.compareTo(amount) < 0) {
            throw new BizException("恢复金额超过已使用额度");
        }

        this.usedAmount = usedAmount.subtract(amount);
        this.availableAmount = availableAmount.add(amount);
    }

    /**
     * 校验操作金额
     */
    private void checkAmount(BigDecimal amount) {

        if (amount == null || amount.signum() <= 0) {
            throw new BizException("操作金额必须大于0");
        }
    }
}
```

> 为了突出领域行为，上述代码省略了对象的创建及持久化还原过程，这两个过程同样需要保证对象初始状态的合法性。

我们将原先散落在各个 Service 中的业务逻辑封装到了 ​`Credit`​ 对象内部，同时将原来的 ​`@Data`​ 注解替换成了 ​`@Getter`​，移除了对外暴露的 Setter 方法。此时，外部如果想要修改授信额度，只能通过对象提供的业务方法。

```java
// 客户提交贷款申请，冻结额度
credit.freeze(amount, LocalDate.now());

// 贷款审批拒绝，解冻额度
credit.unfreeze(amount);

// 贷款成功放款，扣减额度
credit.deduct(amount);

// 客户归还本金，恢复额度
credit.restore(principalAmount);
```

授信状态是否有效、授信是否过期、可用额度是否充足，这些都由 ​`Credit`​ 对象自己负责。这种将数据与业务行为封装在同一个对象中，由对象自身维护业务规则和内部状态的模型，通常被称为**充血模型（Rich Domain Model）**。

回到同样一个需求：

> 授信到期前 30 天内，不允许客户发起新的贷款申请，但仍然允许客户正常还款。

采用充血模型后，我们只需要在 ​`Credit`​ 的冻结行为中增加对应的业务规则。

```java
public void freeze(BigDecimal amount, LocalDate today) {

    // 其他业务逻辑

    if (!expireDate.isAfter(today.plusDays(30))) {
        throw new BizException("授信即将到期，不允许申请贷款");
    }

    this.availableAmount = availableAmount.subtract(amount);
    this.frozenAmount = frozenAmount.add(amount);
}
```

所有通过该方法冻结额度的业务都会受到这条规则的约束，同时正常的还款行为不受影响。这也是封装业务行为所带来的好处之一，业务规则有了明确的归属。

### Service 与充血的区别

看到这里，可能有人会产生一个疑问，难道 DDD 就是把原先写在 Service 中的业务逻辑移动到实体类中，再去掉 Setter 方法吗？另外，如果我将校验、调额这些重复的业务逻辑抽取出来，封装到一个公共的 ​`CreditService`​ 中。这样做在一定程度上解决了代码重复和业务逻辑分散的问题。那么，这是否意味着贫血模型的问题已经得到了解决呢？显然没有这么简单。

#### 业务规则控制

先说 Service 与充血的核心区别：**贫血模型通过约定来保证业务规则得到执行，充血模型可以通过封装来强制业务规则得到执行。**

同样一个冻结额度的动作，对比一下贫血与充血：

- 贫血模型的调用方式 ​`creditService.freeze(credit, amount);`​

- 对比充血模型：​`credit.freeze(amount);;`​

如果单从代码实现来看，两者似乎没有什么区别，甚至连业务逻辑都是完全一致的，只是将 ​`CreditService`​ 中的方法移动到了 ​`Credit`​ 中，减少了一个方法参数。但两者在设计思想上存在一个本质区别。**业务数据的拥有者和业务规则的维护者是否是同一个对象。**

在贫血模型中，​`Credit`​ 负责持有数据，​`CreditService`​ 负责操作数据。尽管已经提供了统一的额度冻结方法，但无法避免其他 Service 直接通过 Setter 方法操作额度数据。

```mermaid
flowchart TD
    subgraph callers[业务服务]
        direction TB
        A[LoanService]
        C[RepaymentService]
        D[BatchService]
    end
    callers -->|调用额度服务| B[CreditService]
    B -->|Getter 读取数据| E[Credit]
    B -->|Setter 修改数据| E
    callers -. 可以绕过业务规则 .-> E
    class B pending
    class E info
```

而在充血模型中，由于移除了 Setter 方法，外部无法直接修改对象内部的状态。在正常使用该对象的情况下，任何想要冻结额度的调用者，都必须经过 ​`Credit`​ 内部的业务规则校验。

```mermaid
flowchart TD
    A[LoanService] -->|freeze| E
    B[RepaymentService] -->|restore| E
    C[BatchService] -->|unfreeze| E
    subgraph E[Credit]
        F[业务行为]
        G[业务规则校验]
        H[私有属性]
        F --> G --> H
    end
    class H info
```

#### 业务不变量

假设我们的授信额度存在这样一条业务规则：**授信总额度 = 可用额度 + 冻结额度 + 已使用额度**

任何一次额度操作完成后，都必须满足这个等式。这就是前面提到的**业务不变量（Invariant）**。

即使项目中已经存在一个正确实现的 ​`CreditService.freeze()`​，也无法从对象设计层面避免这个问题。

而在充血模型中，调额只能调用充血模型提供的方法，所以可以将业务不变量的逻辑放到方法中维护

```java
public void freeze(BigDecimal amount) {

    // 业务规则校验
    checkFreeze(amount);

    this.availableAmount = availableAmount.subtract(amount);
    this.frozenAmount = frozenAmount.add(amount);
}
// 外部只能执行
credit.freeze(new BigDecimal("30000"));
```

调用者无需知道：

- 哪些属性需要修改。
- 哪个属性应该增加。
- 哪个属性应该减少。
- 属性之间存在什么约束关系。

这些全部由 ​`Credit`​ 对象自己维护。这意味着，**充血模型将维护业务不变量的责任收归到了拥有这些数据的对象内部。**这也是面向对象中封装的真正意义。

假设我们继续对上述授信额度模型进行业务分析，可能还会遇到以下问题。

- 如果一笔授信额度可以关联多笔贷款申请，那么冻结额度时是否需要记录对应的贷款申请编号？
- 假设客户同时提交了两笔贷款申请，其中一笔审批拒绝，如何保证解冻的是对应申请的额度？
- 同一笔放款成功通知被资金方重复推送，如何避免重复扣减额度？
- 授信额度和额度冻结记录应该放在同一个对象中维护吗？
- 客户申请贷款时，还需要校验客户是否存在逾期、经销商是否具备展业资格，这些逻辑应该放在哪里？
- 贷款申请审批通过后，需要生成合同、发送短信、通知经销商，这些行为也应该放在贷款申请对象中吗？

如果我们将所有与授信相关的业务逻辑都塞进 ​`Credit`​ 对象中，那么随着业务不断发展，原先几千行的 Service 很可能就变成了一个几千行的实体类。

因此，我们还需要进一步思考：

**一个业务对象应该承担哪些职责？不同业务对象之间应该如何协作？哪些对象需要共同维护业务一致性？整个系统又应该如何划分业务边界？**

这些正是 DDD 试图解决的问题。