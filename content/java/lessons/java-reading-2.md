---
title: Reading an Interface & Service Layer
kind: theory_practice
xp: 10
---
=== theory
Java projects commonly separate contracts (`Notifier.java`) from orchestration (`Main.java`). Read the interface's abstract and `default` methods before wiring implementations.
=== task
Read `Notifier.java` and complete `Main.java`:
1. Implement `class ConsoleNotifier implements Notifier`:
   - `private final String channel;`
   - Constructor `public ConsoleNotifier(String channel)`
   - `@Override public String send(String msg)` returning `"[" + channel + "] " + msg`
2. In `Main.main`:
   - Create `Notifier n = new ConsoleNotifier("OPS");`.
   - Print `n.send("Deploy started")` and `n.sendUrgent("Disk 90%")`.
=== hint
`Notifier.sendUrgent(String msg)` is already implemented as a `default` method in `Notifier.java` calling `send("[URGENT] " + msg)`.
=== starter
==> Main.java <==
// Implement ConsoleNotifier implements Notifier

public class Main {
  public static void main(String[] args) {
    // Create Notifier("OPS") and print send and sendUrgent results
  }
}

==> Notifier.java <==
public interface Notifier {
  String send(String msg);

  default String sendUrgent(String msg) {
    return send("[URGENT] " + msg);
  }
}
=== solution
==> Main.java <==
class ConsoleNotifier implements Notifier {
  private final String channel;

  public ConsoleNotifier(String channel) {
    this.channel = channel;
  }

  @Override
  public String send(String msg) {
    return "[" + channel + "] " + msg;
  }
}

public class Main {
  public static void main(String[] args) {
    Notifier n = new ConsoleNotifier("OPS");
    System.out.println(n.send("Deploy started"));
    System.out.println(n.sendUrgent("Disk 90%"));
  }
}

==> Notifier.java <==
public interface Notifier {
  String send(String msg);

  default String sendUrgent(String msg) {
    return send("[URGENT] " + msg);
  }
}
=== tests
output | Prints normal and urgent notifications using default method | [OPS] Deploy started\n[OPS] [URGENT] Disk 90%
code | Implements Notifier and calls sendUrgent | /\bimplements\s+Notifier\b[\s\S]*\.sendUrgent\s*\(/