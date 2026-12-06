---
title: Reading an Async Repository Service
kind: theory_practice
xp: 15
---
=== theory
Real Dart apps separate async data fetching (`lib/repo.dart`) from presentation/orchestration (`main.dart`). Trace the return types (`Future<List<UserRecord>>`) and existing helper methods before adding new queries.
=== task
Read `lib/repo.dart` and `main.dart`:
1. In `lib/repo.dart`, implement `Future<List<String>> activeUserNames() async` on `UserRepo` that awaits `fetchAll()`, filters `u.active`, maps to `u.name`, and returns the `List<String>`.
2. In `main.dart`, await `repo.activeUserNames()` and print `'Active: ${names.join(', ')}'`.
=== hint
Inside `activeUserNames()`, write `final users = await fetchAll();` then `return users.where((u) => u.active).map((u) => u.name).toList();`.
=== starter
==> main.dart <==
import 'lib/repo.dart';

Future<void> main() async {
  final repo = UserRepo();
  // Await repo.activeUserNames() and print 'Active: ...'
}

==> lib/repo.dart <==
class UserRecord {
  final String name;
  final bool active;

  UserRecord(this.name, this.active);
}

class UserRepo {
  Future<List<UserRecord>> fetchAll() async {
    return await Future.delayed(Duration(milliseconds: 5), () => [
      UserRecord('Ada', true),
      UserRecord('Bob', false),
      UserRecord('Lin', true),
    ]);
  }

  Future<List<String>> activeUserNames() async {
    // Filter active users and return their names
    return [];
  }
}
=== solution
==> main.dart <==
import 'lib/repo.dart';

Future<void> main() async {
  final repo = UserRepo();
  final names = await repo.activeUserNames();
  print('Active: ${names.join(', ')}');
}

==> lib/repo.dart <==
class UserRecord {
  final String name;
  final bool active;

  UserRecord(this.name, this.active);
}

class UserRepo {
  Future<List<UserRecord>> fetchAll() async {
    return await Future.delayed(Duration(milliseconds: 5), () => [
      UserRecord('Ada', true),
      UserRecord('Bob', false),
      UserRecord('Lin', true),
    ]);
  }

  Future<List<String>> activeUserNames() async {
    final users = await fetchAll();
    return users.where((u) => u.active).map((u) => u.name).toList();
  }
}
=== tests
output | Prints active user names from async repository | Active: Ada, Lin
code | Uses await fetchAll() and .where/.map | /\bawait\s+fetchAll\s*\(\)[\s\S]*\.where\s*\([\s\S]*\.map\s*\(/
