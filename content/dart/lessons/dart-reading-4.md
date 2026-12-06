---
title: Complete a Multi-File Report Formatter
kind: theory_practice
xp: 15
---
=== theory
Reading enum-driven formatting logic across files helps you spot missing branches and reuse existing `jsonEncode` serializers instead of hand-building JSON strings.
=== task
Read `lib/formatter.dart` and `main.dart`:
1. In `lib/formatter.dart`, `statusEmoji(BuildState state)` is missing `BuildState.failed => '[ERR]'` (currently falls back to `'?'`). Add `BuildState.failed => '[ERR]'` to the `switch` expression.
2. In `main.dart`, use `formatBuildReport(builds)` (already defined in `lib/formatter.dart`) and print both the formatted lines and `jsonEncode({'total': builds.length, 'ok': okCount})`.
=== hint
Check `BuildState.values` in `lib/formatter.dart`: `queued`, `passed`, and `failed`.
=== starter
==> main.dart <==
import 'dart:convert';
import 'lib/formatter.dart';

void main() {
  final builds = [
    BuildJob('api', BuildState.passed),
    BuildJob('web', BuildState.failed),
    BuildJob('cli', BuildState.queued),
  ];
  // Print formatBuildReport(builds) and JSON summary
}

==> lib/formatter.dart <==
enum BuildState { queued, passed, failed }

class BuildJob {
  final String target;
  final BuildState state;

  BuildJob(this.target, this.state);
}

String statusTag(BuildState state) {
  return switch (state) {
    BuildState.queued => '[WAIT]',
    BuildState.passed => '[OK]',
    _ => '?',
  };
}

String formatBuildReport(List<BuildJob> jobs) {
  return jobs.map((j) => '${statusTag(j.state)} ${j.target}').join('\n');
}
=== solution
==> main.dart <==
import 'dart:convert';
import 'lib/formatter.dart';

void main() {
  final builds = [
    BuildJob('api', BuildState.passed),
    BuildJob('web', BuildState.failed),
    BuildJob('cli', BuildState.queued),
  ];
  final okCount = builds.where((b) => b.state == BuildState.passed).length;
  print(formatBuildReport(builds));
  print(jsonEncode({'total': builds.length, 'ok': okCount}));
}

==> lib/formatter.dart <==
enum BuildState { queued, passed, failed }

class BuildJob {
  final String target;
  final BuildState state;

  BuildJob(this.target, this.state);
}

String statusTag(BuildState state) {
  return switch (state) {
    BuildState.queued => '[WAIT]',
    BuildState.passed => '[OK]',
    BuildState.failed => '[ERR]',
  };
}

String formatBuildReport(List<BuildJob> jobs) {
  return jobs.map((j) => '${statusTag(j.state)} ${j.target}').join('\n');
}
=== tests
output | Prints formatted build tags and JSON summary | [OK] api\n[ERR] web\n[WAIT] cli\n{"total":3,"ok":1}
code | Handles BuildState.failed in statusTag | /BuildState\.failed\s*=>\s*'\[ERR\]'/
