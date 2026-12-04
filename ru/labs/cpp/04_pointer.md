---
slug: ru/cpp/labs/pointer
---
<!-- course-site-backlink:start -->
[Этот урок на сайте](https://cpp.curmanschii.top/ru/cpp/labs/pointer/)
<!-- course-site-backlink:end -->
# Указатели

- [Видео про указатели](https://www.youtube.com/watch?v=859Y0Q8pyLg&list=PL4sUOB8DjVlWUcSaCu0xPcK7rYeRwGpl7&index=8)
- [Видео по основам, более углубленная информация](https://www.youtube.com/watch?v=9AhNOjjyAwU&list=PL4sUOB8DjVlWUcSaCu0xPcK7rYeRwGpl7&index=14)

## Концепты

- Адрес памяти
- Указатель
- Обозначение типа указателя
- Получение адреса переменной
- Вписывание по адресу и считывание по адресу, используя dereference (разыменовывание)
- Размер указателя vs размер того, на что он указывает
- Почемы указатели с разным размером элемента несовместимы

## Примеры на понимание

Объясните, что произойдет в следующих отрезках кода.
Также, запустите данный код, чтобы убедиться в правильности вашей логики.

> Там, где `main` не был расписан, код помещается в типичный основной файл:
> ```cpp
> #include <iostream>
> #include <cstdint>
>
> int main()
> {
>     // сюда
> }
> ```


### 1. Адрес переменной
```cpp
int a{ 5 };
int* b{ &a }; // int* b = &a;
std::cout << b;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#1-адрес-переменной)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

`int* b{ &a }` сохраняет в `b` адрес переменной `a`.
Далее печатается *адрес*, сохраненный в `b`.
Не значение по адресу из `b` (записали бы как `*b`), а адрес в `b`.
</details>

<details>
<summary>Какой тип у переменной <code>b</code>?</summary>

Синтаксис определения переменных состоит из:
1. типа;
2. имеми переменной;
3. необязательно, инициализации.

`int* b{ &a };` — здесь:
1. `int*` — это тип;
2. `b` — это имя переменной;
3. `{ &a }` — это инициализация.

**У `b` тип не `int`, а `int*`!**
</details>

<details>
<summary>Какой тип у выражения <code>&a</code>?</summary>

`&` — это оператор, получающий *адрес переменной*.
`&` применяется **не на значение `a`, а на саму переменную `a`**.

Тип `&a` — это `int*`.
Этот тип хранит во время компиляции информацию о том,
что **получаемый адрес является именно адресом переменной типа `int`, 
а не какого-то другого типа**.

> `&` способен дать адрес *любого объекта*, но об этом в 13-й лабе.
</details>

### 2. Адрес неинициализированной переменной.

Допустимо ли подобное?

```cpp
int a;
int* b{ &a };
std::cout << b;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#2-адрес-неинициализированной-переменной)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

Можно брать адрес неинициализированной переменной.
Напечатается как обычный адрес.

Недопустимо было бы *считывать по* этому адресу.
</details>

### 3. Оператор dereference (на запись)
```cpp
int a { 1 };
int* b{ &a };
*b = 2;
std::cout << a;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#3-оператор-dereference-на-запись)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

В `b` был сохранен адрес переменной `a`.

На строчке `*b = 2`, `*b` позволяет сослатся на переменную, 
находящуюся по адресу из `b`, то есть на `a`.

`*b = 2` -> `a = 2` вписывает `2` в `a`.
</details>

### 4. Число как адрес

Допустимо ли подобное?

```cpp
int* b{ 32 };
std::cout << *b;
std::cout << std::endl;
```

<details>
<summary>Трассировка выполнения</summary>

<!-- <visualization decoy> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#4-число-как-адрес)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

Нет. Адрес невозможно задать так напрямую, его необходимо получать используя
оператор `&` на что-то с чем связан адрес (например, переменную).
</details>

### 5. Оператор dereference (на чтение)
```cpp
int a{ 5 };
int b{ *(&a) };
std::cout << b;
std::cout << std::endl;
```

<details>
<summary>Правильный ответ:</summary>

Вычисление выражения `*(&a)`:
- `&a` переходит в адрес переменной `a` (скажем, 32).
- `*32` переходит по адресу, позволяя обращатся к переменной `a`.
- ссылка на `a` в качестве выражения дает значение переменной `a`, 5.

`*(&a)` -> `*32` -> `a` -> `5`
</details>

### 6. Пробелы в объявлениях указателей

```cpp
int value{ 5 };
int* a{ &value };
int *b{ &value };
int * c{ &value };
int     *     d{ &value };
     *     a = 6;
std::cout << *b << std::endl;
std::cout << *c << std::endl;
std::cout <<     *     d << std::endl;
```

<details>
<summary>Ответ</summary>

Трижды печатает `6`.
`int* a`, `int *b`, `int * c` и `int     *     d` объявляют указатели типа `int*`.
Пробелы между этими токенами не меняют смысл объявления.
Все четыре указателя хранят адрес одной переменной.
Пробелы вокруг оператора разыменования тоже ничего не меняют: `*a` и `     *     a` обращаются к одной переменной.
</details>

### 7. Печать сложного выражения
```cpp
int a{ 5 };
int* b{ &a };
std::cout << (*b) + 7;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#7-печать-сложного-выражения)

<!-- </visualization> -->

</details>

<details>
<summary>Правильный ответ:</summary>

`(*b) + 7` это выражение. Вычисляется по частям:
- `(*b)` означает переход по адресу из `b` и восприятие этого как переменной `a`.
- `(*b) + 7` -> `a + 7` - `a` заменяется на значение из `a`, потому что используется в качестве выражения.
- `5 + 7` -> `12`.
</details>

### 8. Указатель на больший тип данных
```cpp
uint8_t a{ 5 };
int* b{ &a };
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#8-указатель-на-больший-тип-данных)

<!-- </visualization> -->

</details>

<details>
<summary>Правильный ответ:</summary>

Ошибка компиляции (см. видео про указатели)
</details>

### 9. Указатель на меньший тип данных
```cpp
int a = 5;
uint8_t* b = &a;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#9-указатель-на-меньший-тип-данных)

<!-- </visualization> -->

</details>

<details>
<summary>Правильный ответ:</summary>

Ошибка компиляции (см. видео про указатели)
</details>

### 10. Зависимость адреса от значения

Будет ли в `b` и в `c` тот же адрес?
```cpp
int a = 5;
int* b = &a;
a = 6;
int* c = &a;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#10-зависимость-адреса-от-значения)

<!-- </visualization> -->

</details>

<details>
<summary>Правильный ответ:</summary>

Будет тот же адрес.

Переменные *никогда не меняют свой адрес*.
`a = 6` впишет 6 в уже имеющуюся ячейку памяти.
Это не перенаправляет `a` в другую ячейку.

`&a` берет адрес *ячейки* `a`, а не значения в ней.
Он всегда будет давать тот же адрес, вне зависимости от того, 
какое значение сохранили в `a`.
</details>


### 11. Это та же память!
```cpp
int a = 5;
int* ap = &a;

*ap = 6;
std::cout << a;
std::cout << std::endl;

a = 7;
std::cout << *ap;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#11-это-та-же-память)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

Запись и чтение всегда происходит по тому же адресу.
`ap` содержит адрес переменной `a`.
Запись в или чтение из `*ap` эквивалентно работе с `a` напрямую.
</details>

### 12. Инициализация через указатель

Допустимо ли подобное?
```cpp
int a;
int* b = &a;
*b = 5;
std::cout << a;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#12-инициализация-через-указатель)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

Переменную можно *инициализировать* через указатель. 
Подобное допустимо.
</details>

### 13. Перезапись указателя
```cpp
int a = 5;

int* p = &a;
*p = 6;

int b = 7;

p = &b;
*p = 8;

std::cout << a;
std::cout << std::endl;

std::cout << b;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#13-перезапись-указателя)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

На строчке `p = &b` перезаписывается сам *адрес* из `p` на адрес другой переменной (`b`).

`*p = 8` впишет 8 уже в `b`.

</details>

### 14. Двойной указатель
```cpp
int a = 5;
int b = 6;
int* p = &a;
int** pp = &p;
**pp = 7;
        
*pp = &b;
**pp = 8;

std::cout << a;
std::cout << std::endl;

std::cout << b;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#14-двойной-указатель)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>
 
```cpp
int a = 5; // скажем, адрес = 32
int b = 6; // скажем, адрес = 36
int* p = &a; // адрес p = 40, адрес в p = 32
int** pp = &p; // адрес в pp = 40
**pp = 7; // *(*pp) --> *(40) --> *(p) --> *32 --> a
         // то есть a = 7
*pp = &b; // адрес в p = 36
**pp = 8; // *(*pp) --> *(40) --> *(p) --> *36 --> b
         // то есть b = 8

std::cout << a;
std::cout << std::endl;

std::cout << b;
std::cout << std::endl;
```
</details>

### 15. auto из адреса

```cpp
int value{ 5 };
auto p{ &value };
*p = 8;
std::cout << value << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#15-auto-из-адреса)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

У `&value` тип `int*`, поэтому у `p` тоже тип `int*`.
Печатает `8`: запись через указатель с выведенным типом изменяет `value`.
</details>

### 16. auto из указателя и его значения

```cpp
int value{ 5 };
int* p{ &value };
auto copiedPointer{ p };
auto copiedValue{ *p };
*copiedPointer = 8;
std::cout << value << std::endl;
std::cout << copiedValue << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#16-auto-из-указателя-и-его-значения)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

У `p` тип `int*`, а у `*p` — `int`.
Поэтому `copiedPointer` указывает на ту же переменную, а `copiedValue` — отдельная копия целого числа.
Печатает `8` и `5`.
</details>

### 17. auto из адреса указателя

```cpp
int value{ 5 };
int* p{ &value };
auto pp{ &p };
**pp = 9;
std::cout << value << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#17-auto-из-адреса-указателя)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

У `&p` тип `int**`, поэтому у `pp` тип `int**`.
`*pp` обращается к `p`, а `**pp` — к `value`.
Печатает `9`.
</details>

### 18. Размеры указателей
```cpp
int a = 7;
int* pa = &a;
void* voidp = pa;

uint8_t c = 9;
uint8_t* pc = &c;

std::cout << sizeof(pa);
std::cout << std::endl;

std::cout << sizeof(voidp);
std::cout << std::endl;

std::cout << sizeof(pc);
std::cout << std::endl;
```

<details>
<summary>Ответ</summary>

Размер указателя любого типа тот же, потому что это лишь адрес памяти.

На 64-битных системах размер любого указателя 64 бита (скорее всего вы на 64-битной).
</details>

### 19. Размер указателя и переменной

```cpp
int a = 7;
int* ap = &a;

std::cout << sizeof(a);
std::cout << std::endl;

std::cout << sizeof(ap);
std::cout << std::endl;

std::cout << sizeof(*ap);
std::cout << std::endl;
```


<details>
<summary>Ответ</summary>

`sizeof(a)` это то же, что и `sizeof(int)`, 4.

`sizeof(ap)` это то же, что и `sizeof(int*)`, 8.

`sizeof(*ap)` не вычисляет выражение `*ap`, а лишь смотрит, какой тип у результата был бы.
Чтение из `*ap` дало бы `int`, поэтому считается `sizeof(int)`, 4.
</details>

### 20. Указатель на самого себя
```cpp
void* p = nullptr;
p = static_cast<void*>(&p);

std::cout << p;
std::cout << std::endl;

std::cout << &p;
std::cout << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#20-указатель-на-самого-себя)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

`&p` берет адрес самой переменной `p`.
Тип выражения `&p` — это `void**` (адрес переменной типа `void*`).

`static_cast<void*>(...)` явно преобразует этот `void**` в `void*`,
то есть в тип самой переменной `p`.
Поэтому присваивание `p = static_cast<void*>(&p)` сохраняет
в `p` адрес самой `p` — теперь `p` указывает на саму себя.

Напечатаются два одинаковых адреса: значение в `p` и адрес `&p` совпадают.

Если `static_cast<void*>` тут опустить, он все равно произойдет сам по себе
</details>

### 21. Пустая инициализация указателя
```cpp
int* p{};
std::cout << p << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#21-пустая-инициализация-указателя)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Пустые фигурные скобки означают, что указатель инициализируется значением по умолчанию.
Для указателей это значение — `nullptr`.
Это то же самое, что написать `int* p{ nullptr };`.

Поэтому напечатается `0` (нулевой адрес).

Это отличается от `int* p;`: там `p` остаётся неинициализированным, и в нём лежат мусорные данные.
В отличие от неинициализированного указателя, читать сам `p` здесь можно (например, печатать его).
Само разыменовывание `p` всё равно недопустимо, так как он ни на что не указывает.
</details>

### 22. Копирование переменной и указателя с похожими именами

```cpp
int x{ 0 };
int* px{ &x };
int y{ x };
int* py{ px };

*px = 1;

std::cout << x << std::endl;
std::cout << y << std::endl;
std::cout << *px << std::endl;
std::cout << *py << std::endl;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#22-копирование-переменной-и-указателя-с-похожими-именами)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ:</summary>

`int y{ x }` копирует *значение* из `x` — дальше `y` независима от `x`,
поэтому запись через указатель ее не меняет.

`int* py{ px }` копирует *адрес* из `px` — оба указателя смотрят на одну и ту же переменную `x`.

`*px = 1` вписывает `1` в `x`, поэтому напечатается:
- `x` — `1`,
- `y` — `0` (значение скопировано до записи),
- `*px` — `1`,
- `*py` — `1` (указывает туда же, куда и `px`).
</details>

### 23. Запись через указатель на больший тип (1)

```cpp
uint8_t a{ 5 };
int c{ 10 };
int* b{ reinterpret_cast<int*>(&a) };
*b = 300;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#23-запись-через-указатель-на-больший-тип-1)

<!-- </visualization> -->

</details>

<details>
<summary>Что здесь делает <code>reinterpret_cast</code>?</summary>

В примерах 8 и 9 строка `int* b{ &a };` не компилировалась, потому что у `&a` тип `uint8_t*`.
`reinterpret_cast<int*>(&a)` заставляет компилятор воспринять этот же адрес как `int*` без
преобразования значения и без перемещения переменной в памяти.
Это позволяет увидеть, почему компилятор вообще запрещает такое присваивание.
</details>

<details>
<summary>Ответ</summary>

`a` занимает 1 байт (`uint8_t`), а `b` хранит адрес для 4-байтового `int`.
Поскольку `c` имеет тип `int` (4 байта), между `a` и `c` остаются 3 неиспользуемых байта
выравнивания, чтобы адрес `c` был кратен 4.

При разыменовании `b` программа обращается к 4 байтам, начиная с адреса `a`, как к одному
значению типа `int`.
В шестнадцатеричном виде число `300` (`256 + 44`) записывается как `0x0000012C`.
На машине с порядком байтов little-endian присваивание `*b = 300` записывает младший байт
(`0x2C`, то есть `44`) в `a`, а остальные 3 байта (`01 00 00`) выходят за пределы `a` и
перезаписывают байты выравнивания перед `c`.
На машине с big-endian в `a` попадает старший байт (`00`), а в байты выравнивания записываются
`00 01 2C`.
Запись за пределы переменной `a` приводит к неопределенному поведению.
</details>

### 24. Запись через указатель на больший тип (2)

```cpp
uint8_t a{ 5 };
uint8_t c{ 10 };
int* b{ reinterpret_cast<int*>(&a) };
*b = 300;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#24-запись-через-указатель-на-больший-тип-2)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Здесь `c` тоже имеет однобайтовый тип `uint8_t`, поэтому она может располагаться в следующем же
байте сразу после `a`, без промежуточных байтов выравнивания.

Запись 4-байтового числа `300` (`0x0000012C`) через `*b` меняет 4 байта, начиная с адреса `a`.
На машине с little-endian первый байт (`0x2C`, то есть `44`) перезаписывает `a`, второй байт
(`0x01`, то есть `1`) перезаписывает соседнюю переменную `c`, а оставшиеся два байта (`00 00`)
выходят дальше за пределы `c`.
Хотя переменная `c` в присваивании вообще не упоминается, запись `*b = 300` портит ее значение.
Запись в чужую память за пределами `a` приводит к неопределенному поведению.
</details>

### 25. Чтение через указатель на больший тип (1)

```cpp
uint8_t a{ 42 };
int c{ 10 };
int* b{ reinterpret_cast<int*>(&a) };
int x{ *b };
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#25-чтение-через-указатель-на-больший-тип-1)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

При чтении `*b` берутся 4 байта, начиная с адреса `a`, чтобы собрать из них одно число типа
`int`.
Переменной `a` принадлежит только первый байт (`42`, или `0x2A` в шестнадцатеричном виде).
Следующие 3 байта приходятся на неинициализированное выравнивание перед `c` и содержат мусорные
значения (`??`).

Чтение за пределами `a` приводит к неопределенному поведению.
Значение `x` собирается из одного байта `a` и трех неинициализированных байтов выравнивания
(`0x??????2A` на little-endian или `0x2A??????` на big-endian).
</details>

### 26. Чтение через указатель на больший тип (2)

```cpp
uint16_t a{ 5 };
uint16_t c{ 2 };
int* b{ reinterpret_cast<int*>(&a) };
int x{ *b };
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#26-чтение-через-указатель-на-больший-тип-2)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

`a` и `c` занимают по 2 байта (`uint16_t`) и лежат в памяти вплотную друг к другу (`05 00` и
`02 00` на little-endian).
Все 4 байта, начиная с адреса `a`, содержат известные значения без пустых байтов выравнивания,
однако чтение 4-байтового `int` через `*b` все равно выходит за границы `a` в память переменной
`c`, что приводит к неопределенному поведению.

На машине с little-endian 4 байта `05 00 02 00` складываются в число `0x00020005`, то есть
`131077`.
На машине с big-endian байты `00 05 00 02` дают `0x00050002`, то есть `327682`.
</details>

### 27. Запись через указатель на меньший тип (1)

```cpp
int a{ 5 };
uint8_t* b{ reinterpret_cast<uint8_t*>(&a) };
*b = 2;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#27-запись-через-указатель-на-меньший-тип-1)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

`a` занимает 4 байта, тогда как указатель `b` типа `uint8_t*` обращается только к 1 байту по
начальному адресу `a`.
Присваивание `*b = 2` перезаписывает только этот первый байт переменной `a` значением `02`, а
остальные 3 байта не трогает.

На машине с little-endian первый байт `a` младший (`05 00 00 00` превращается в `02 00 00 00`),
поэтому значение `a` меняется на `2`.
На машине с big-endian первый байт `a` старший (`00 00 00 05` превращается в `02 00 00 05`, то
есть `0x02000005`), поэтому значение `a` меняется на `33554437`.
</details>

### 28. Запись через указатель на меньший тип (2)

```cpp
int a{ 261 };
uint8_t* b{ reinterpret_cast<uint8_t*>(&a) };
*b = 0;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#28-запись-через-указатель-на-меньший-тип-2)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Число `261` равно `256 + 5`, или `0x00000105`.
На машине с little-endian 4 байта переменной `a` хранятся как `05 01 00 00`.
Так как у `b` тип `uint8_t*`, запись `*b = 0` обнуляет только первый байт (`05` становится
`00`), не затрагивая остальные 3 байта.
Во втором байте остается `01` (`256`), поэтому в `a` получается `256` (`00 01 00 00`), а не
`0`.

На машине с big-endian байты `a` хранятся как `00 00 01 05`, поэтому запись `0` в первый байт
не меняет `a` (`261`).
</details>

### 29. Чтение через указатель на меньший тип

```cpp
int a{ 261 };
uint8_t* b{ reinterpret_cast<uint8_t*>(&a) };
uint8_t x{ *b };
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization punning> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#29-чтение-через-указатель-на-меньший-тип)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

При разыменовании указателя `b` типа `uint8_t*` считывается только 1 байт по начальному адресу
`a`, а остальные 3 байта `a` игнорируются.
На машине с little-endian первый байт числа `261` (`05 01 00 00`) равен `05`, поэтому в `x`
попадает `5`.
На машине с big-endian первый байт числа `261` (`00 00 01 05`) равен `00`, поэтому в `x`
попадает `0`.
</details>


## Задания на проверку типов

Каждый фрагмент независим. Компилируется ли он? Назовите типы обеих сторон последнего присваивания.
Большинство фрагментов намеренно неверны; объясните исправление вместо попытки их выполнить.

### 1. Целое число присваивается указателю

```cpp
int value{ 5 };
int* p{};
p = value;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#1-целое-число-присваивается-указателю)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
Справа тип `int`, а слева требуется `int*`.
Чтобы сохранить адрес, используйте `p = &value;`.
</details>

### 2. Указатель присваивается двойному указателю

```cpp
int value{ 5 };
int* p{ &value };
int** pp{};
pp = p;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#2-указатель-присваивается-двойному-указателю)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `p` тип `int*`, а для `pp` требуется `int**`.
Используйте `pp = &p;`, чтобы указать на переменную-указатель.
</details>

### 3. Указатель присваивается целому числу

```cpp
int value{ 5 };
int* p{ &value };
int result{};
result = p;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#3-указатель-присваивается-целому-числу)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
`p` — адрес типа `int*`, а не целочисленное значение.
Используйте `result = *p;`, чтобы скопировать значение по указателю.
</details>

### 4. Адрес указателя присваивается указателю

```cpp
int value{ 5 };
int* p{ &value };
int* other{};
other = &p;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#4-адрес-указателя-присваивается-указателю)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&p` тип `int**`, а у `other` — `int*`.
Используйте `other = p;`, чтобы скопировать сохранённый адрес, либо объявите `other` как `int**` для хранения `&p`.
</details>

### 5. Адрес целого числа присваивается двойному указателю

```cpp
int value{ 5 };
int** pp{};
pp = &value;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#5-адрес-целого-числа-присваивается-двойному-указателю)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&value` тип `int*`, а не `int**`.
Дополнительная `*` в объявлении не означает, что переменная принимает любой адрес.
</details>

### 6. Копирование указателя через двойной указатель

```cpp
int value{ 5 };
int* p{ &value };
int** pp{ &p };
int* other{};
other = *pp;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#6-копирование-указателя-через-двойной-указатель)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Компилируется.
У `*pp` тип `int*`, поэтому присваивание допустимо.
Теперь `other` и `p` указывают на одно целое число.
</details>

### 7. Одно разыменование вместо двух

```cpp
int value{ 5 };
int* p{ &value };
int** pp{ &p };
int result{};
result = *pp;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#7-одно-разыменование-вместо-двух)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `*pp` тип `int*`, а для `result` нужен `int`.
Используйте `result = **pp;`, чтобы прочитать целое число.
</details>

### 8. Запись через два разыменования

```cpp
int value{ 5 };
int* p{ &value };
int** pp{ &p };
**pp = 8;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#8-запись-через-два-разыменования)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Компилируется.
`**pp` обращается к переменной `value` типа `int`.
Присваивание допустимо и записывает в неё `8`.
</details>

### 9. Адрес size_t присваивается указателю на int8_t

```cpp
#include <cstddef>
#include <cstdint>
size_t count{ 3 };
int8_t* p{};
p = &count;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#9-адрес-size_t-присваивается-указателю-на-int8_t)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&count` тип `size_t*`, а не `int8_t*`.
Указатели сохраняют тип переменной; это присваивание не выполняет числовое преобразование.
</details>

### 10. Адрес int8_t присваивается указателю на size_t

```cpp
#include <cstddef>
#include <cstdint>
int8_t value{ 3 };
size_t* p{};
p = &value;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#10-адрес-int8_t-присваивается-указателю-на-size_t)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&value` тип `int8_t*`, а для `p` требуется `size_t*`.
Даже если число помещается в обоих типах, их указатели не становятся совместимыми.
</details>

### 11. Значение int8_t присваивается size_t

```cpp
#include <cstddef>
#include <cstdint>
int8_t value{ 3 };
size_t count{};
count = value;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#11-значение-int8_t-присваивается-size_t)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Компилируется.
Это числовое присваивание, поэтому значение преобразуется в `size_t`.
В `count` записывается `3`.
Адрес не присваивается и не переинтерпретируется.
</details>

### 12. Значение size_t присваивается указателю

```cpp
#include <cstddef>
size_t count{ 3 };
size_t* p{};
p = count;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#12-значение-size_t-присваивается-указателю)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `count` тип `size_t`, а для `p` требуется `size_t*`.
Размер числового типа не превращает его значения в указатели.
</details>

### 13. Двойной указатель с другим типом данных

```cpp
#include <cstddef>
#include <cstdint>
size_t count{ 3 };
size_t* p{ &count };
int8_t** pp{};
pp = &p;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#13-двойной-указатель-с-другим-типом-данных)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&p` тип `size_t**`, а для `pp` требуется `int8_t**`.
Совпадения числа звёздочек недостаточно: типы данных тоже должны совпадать.
</details>

### 14. Адрес size_t с неверным числом уровней указателя

```cpp
#include <cstddef>
size_t count{ 3 };
size_t** pp{};
pp = &count;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#14-адрес-size_t-с-неверным-числом-уровней-указателя)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Не компилируется.
У `&count` тип `size_t*`, а не `size_t**`.
Сначала создайте указатель на `count`, затем возьмите адрес этого указателя.
</details>

### 15. Присваивание size_t значения int8_t, прочитанного через указатель

```cpp
#include <cstddef>
#include <cstdint>
int8_t small{ 3 };
int8_t* p{ &small };
size_t count{};
count = *p;
```

<details>
<summary>Выполнение по шагам</summary>

<!-- <visualization types> -->

[▶ Пошаговое выполнение на сайте курса](https://cpp.curmanschii.top/ru/cpp/labs/pointer/#15-присваивание-size_t-значения-int8_t-прочитанного-через-указатель)

<!-- </visualization> -->

</details>

<details>
<summary>Ответ</summary>

Компилируется.
У `*p` тип `int8_t`, поэтому числовое значение преобразуется в `size_t`.
В `count` записывается `3`; сам указатель не присваивается.
</details>
