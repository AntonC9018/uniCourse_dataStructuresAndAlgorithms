---
slug: en/cpp/labs/reference
---
<!-- course-site-backlink:start -->
[This lesson on the website](https://cpp.curmanschii.top/en/cpp/labs/reference/)
<!-- course-site-backlink:end -->
# References

## Concepts

- rvalue, lvalue
- Reference
- References cannot be null

## Comprehension questions

What will happen when this code is run? Why?

> Unless `main` is shown explicitly, assume the code appears in a typical main file:
> ```cpp
> #include <iostream>
> #include <array> // required for std::array
>
> int main()
> {
>     // here
> }
> ```

### 1. Assigning to a numeric literal
```cpp
5 = 6;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#1-assigning-to-a-numeric-literal)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`5` is an rvalue, so it cannot appear on the left-hand side of an assignment.
</details>

### 2. Taking the address of a number
```cpp
int* a = &5;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#2-taking-the-address-of-a-number)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

You cannot take the address of an rvalue. 
You can take the address only of an lvalue (an expression that designates an object),
because a numeric literal does not designate an object in memory.
</details>

### 3. Taking the address of an expression
```cpp
int* a = &(5 + 6);
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#3-taking-the-address-of-an-expression)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

The situation is similar: `(5 + 6)` is an rvalue.
It is impossible to take the address of an rvalue.
</details>

### 4. Reference from a number
```cpp
int& a = 5;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#4-reference-from-a-number)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

An `int&` can bind only to an lvalue—an expression that designates an object—
because `a` must ultimately refer to an object in memory, not merely a value.
</details>

### 5. Reference from a variable
```cpp
int a = 5;
int& b = a;
std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#5-reference-from-a-variable)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

Here, `b` is a *reference* to `a`.
The compiler may treat `b` as another name for `a`
or implement it internally using a pointer to `a`.

When reading a value, using the name `b` is equivalent to using the name `a`
—both names refer to the same object.
Unlike `b`, `a` is an object. When its declaration is executed,
storage is allocated for it, typically on the stack.

`5` will be printed 2 times.
</details>

### 6. Reference from a reference
```cpp
int a = 5;
int& b = a;
int& c = b;
c = 6;
std::cout << a << std::endl;
std::cout << b << std::endl;
std::cout << c << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#6-reference-from-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`int& c = b;` creates another reference to `a`, because `b` already refers to `a`.
Both `b` and `c` are names for the same object, `a`.

Assigning `6` through `c` overwrites `a`, so `6` will be printed 3 times.
</details>

### 7. Assigning a number to a reference
```cpp
int a = 5;
int& b = a;
b = 6;
std::cout << a << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#7-assigning-a-number-to-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

Here, `a` will be overwritten with `6` through the name `b`.
</details>

### 8. Overwriting a variable that has a reference
```cpp
int a = 5;
int& b = a;
a = 6;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#8-overwriting-a-variable-that-has-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`a` is overwritten directly.

Since `b` is a *reference* to `a`, reading from `b` reads from `a`.
</details>


### 9. Reference from an expression
```cpp
int a = 5;
int& b = a + 7;
std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#9-reference-from-an-expression)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`a + 7` is an rvalue, not an lvalue.
Since a non-const lvalue reference cannot bind to an rvalue, this code will not compile.
</details>

### 10. Assignment operator applied to a reference
```cpp
int a = 5;
int& b = a;
b += 7;
std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#10-assignment-operator-applied-to-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`b += 7` updates `a` because `b` refers to `a`.

The same value will be printed for both variables (`12`).
</details>

### 11. Assigning a variable to a reference
```cpp
int a = 1;
int b = 2;
int& c = a;
c = b;
std::cout << a << std::endl;
std::cout << b << std::endl;
std::cout << c << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#11-assigning-a-variable-to-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`c = b` does not rebind the reference; a reference cannot be rebound.

In `c = b`, you can effectively replace `c` with the object it refers to (`a`),
giving `a = b`, which overwrites `a` with the value from `b`, `2`.

The output will be:
```
2
2
2
```

</details>

### 12. Overwriting the referenced variable after assigning through the reference
```cpp
int a = 1;
int b = 2;
int& c = a;
c = b;
c = 3;
std::cout << a << std::endl;
std::cout << b << std::endl;
std::cout << c << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#12-overwriting-the-referenced-variable-after-assigning-through-the-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

Unlike pointers, references cannot be "redirected".

This illustrates that `c` continues to refer to `a`,
even after the line `c = b`.

The output will be:
```
3
2
3
```
</details>

### 13. Reference from a dereference
```cpp
int a = 1;
int* pa = &a;
int& b = *pa;
*pa = 2;
b = 3;
std::cout << a << std::endl;
std::cout << b << std::endl;
std::cout << *pa << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#13-reference-from-a-dereference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`int& b = *pa;` creates a reference to the object pointed to by `pa`.
All 3 expressions now refer to the same object, `a`.

`3` will be printed 3 times.
</details>

### 14. Reassigning a pointer after creating a reference from it
```cpp
int a = 1;
int b = 2;
int* p = &a;
int& r = *p;
p = &b;
r = 3;
std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#14-reassigning-a-pointer-after-creating-a-reference-from-it)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

Reassigning `p` does not change what `r` refers to, so `r = 3` changes `a`.
The output will be:
```
3
2
```
</details>

### 15. A reference cannot hold null
```cpp
int main()
{
    int& x{ nullptr };
}
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#15-a-reference-cannot-hold-null)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

This will not compile: a reference must be bound to a real variable of type `int`,
and `nullptr` is not one. References have no empty state.
</details>

### 16. Taking the address of `nullptr`
```cpp
int main()
{
    int& x{ &nullptr };
}
```

<details>
<summary>Execution trace</summary>

<!-- <visualization decoy> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#16-taking-the-address-of-nullptr)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

This will not compile either: `&` can only be applied to a variable,
and `nullptr` is not a variable, so its address cannot be taken.
</details>

### 17. A reference bound to null is UB
```cpp
#include <iostream>

int main()
{
    int* a = nullptr;
    int& x{ *a };
    std::cout << x << std::endl;
}
```

<details>
<summary>Answer</summary>

This compiles, but it is UB: `*a` follows a null address.
Creating the reference already dereferences null,
so anything can happen (usually a crash).
Unlike a pointer, a reference cannot be compared with `nullptr`: there is nothing to check, and the error is not represented in any way.

Note that writing `&a` here would not compile at all:
`&a` is an `int**`, not an `int`.
</details>

### 18. Overwriting a variable through an address and a reference
```cpp
int a = 1;
int& b = a;
int* c = &b;
*c = 2;
std::cout << a << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#18-overwriting-a-variable-through-an-address-and-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

You can also obtain an address from a reference.
Here, `*c = 2;` will overwrite `a`.
</details>


### 19. References to fields
```cpp
#include <iostream>

struct Position
{
    int x;
    int y;
};

int main()
{
    Position a{ .x = 1, .y = 2 };

    Position& ra = a;

    int& rx = ra.x;
    ra.x = 3;

    ra.y = 4;
    int& ry = ra.y;

    std::cout << rx << std::endl;
    std::cout << ry << std::endl;

    std::cout << ra.x << std::endl;
    std::cout << ra.y << std::endl;

    std::cout << a.x << std::endl;
    std::cout << a.y << std::endl;
}
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#19-references-to-fields)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

References can be created to members of larger objects.

Here, `3` and `4` will be printed everywhere.
</details>

### 20. Reference to a pointer (1)
```cpp
int a = 1;
int b = 2;
int* pa = &a;
int*& rpa = pa;
pa = &b;
*rpa = 3;
std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#20-reference-to-a-pointer-1)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

You can create references to pointers because pointers are also objects that store addresses.

Here, we replace the address stored in `pa`.
The reference `rpa` reflects that change, so dereferencing it accesses `b`.

`*rpa` -> `*pa` -> `*(&b)` -> `b`

`a` will be `1`, and `b` will be `3`.
</details>

### 21. Reference to a pointer (2)
```cpp
int a = 1;
int b = 2;
int* pa = &a;
int*& rpa = pa;
pa = &b;
int& rb = *rpa;
rb = 3;

std::cout << a << std::endl;
std::cout << b << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#21-reference-to-a-pointer-2)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

This illustrates that references can be bound to
any expression that ultimately yields an lvalue.

`rb = 3` will write `3` into `b`.
</details>

### 22. Size of a reference

Is it possible to obtain the size of a reference? What is the size of a reference?

```cpp
#include <iostream>

int main()
{
    int a = 6;
    int& b = a;
    std::cout << sizeof(b) << std::endl;
}
```

<details>
<summary>Answer</summary>

`sizeof(b)` works, but it gives the size of an `int`, not a reference.

The size of a reference itself cannot be obtained; its representation is an implementation detail.

Many compilers implement a reference parameter by passing an address, but this is also an implementation detail.
Such an address is commonly 8 bytes on modern platforms.

> A function needs information from outside its local scope to access a particular variable.
> Passing its address is a straightforward way to provide that information.
</details>

### 23. Example of using references (1)
```cpp
#include <iostream>

void resetAmount(int& amount)
{
    amount = 0;
}
int main()
{
    int appleAmount = 6;
    resetAmount(appleAmount);
    std::cout << appleAmount << std::endl;
}
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#23-example-of-using-references-1)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`appleAmount` will be overwritten with `0` because a reference to it is passed to the function.

Many compilers implement this by passing the *address* of the `appleAmount` variable,
but that detail is hidden from you.
</details>

### 24. Example of using references (2)
```cpp
#include <iostream>

struct Arm
{
    int power;
};

void increasePower(Arm& arm)
{
    arm.power += 1;
}

int main()
{
    Arm arm { 1 };
    increasePower(arm);
    std::cout << arm.power << std::endl;
}
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#24-example-of-using-references-2)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

You can pass references to struct objects to a function.
Here, the function increases the power.
</details>

### 25. `auto` makes a copy
```cpp
int a = 5;
auto b = a;
b = 6;
std::cout << a << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#25-auto-makes-a-copy)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`auto` figures out the type (`int`) but not the reference:
`b` is a separate object holding a copy of `a`.

`b = 6` overwrites only the copy, so `5` will be printed.
</details>

### 26. `auto&` makes a reference
```cpp
int a = 5;
auto& b = a;
b = 6;
std::cout << a << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#26-auto-makes-a-reference)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`auto&` figures out `int` and keeps the reference:
`b` is another name for `a`.

`b = 6` overwrites `a` through that name, so `6` will be printed.

Use `auto&` when you want to change the original —
for example, the elements of an array in a loop —
and `const auto&` when you only want to read it.
</details>

## References to std::array

Include `<array>` for these examples.

### 1. Reference to an array
```cpp
std::array<int, 2> arr{ 1, 2 };
std::array<int, 2>& other{ arr };
other[0] = 3;
std::cout << arr[0] << std::endl;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#1-reference-to-an-array)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

This illustrates creating a reference to an object of C++ array type.
You can think of `other` as another name for `arr`.
</details>

### 2. Reference to an array element
```cpp
std::array<int, 2> arr{ 1, 2 };
int& a = arr[0];
a = 3;
```

<details>
<summary>Execution trace</summary>

<!-- <visualization> -->

[▶ Step through this example on the course site](https://cpp.curmanschii.top/en/cpp/labs/reference/#2-reference-to-an-array-element)

<!-- </visualization> -->

</details>

<details>
<summary>Answer</summary>

`a = 3` overwrites the first element of the array
because `a` refers to the first element, `arr[0]` (an object inside the array).
</details>

### 3. Address of an element through `data`
```cpp
std::array<int, 2> arr { 1, 2 };
int& arr1 = *(arr.data() + 1);
```

<details>
<summary>Answer</summary>

This is similar to the code above, but the expression is more complex.
Here, `arr1` becomes a reference to `arr[1]`.
</details>
