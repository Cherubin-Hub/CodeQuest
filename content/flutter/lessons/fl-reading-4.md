---
title: Reading Multi-File Navigation
kind: theory_practice
xp: 10
---
=== theory
Screens often live in `lib/screens/` and accept model objects via constructor parameters:
- `lib/models/recipe.dart` defines `Recipe` (`title`, `minutes`, `steps`)
- `lib/screens/detail_screen.dart` defines `DetailScreen` expecting `required this.recipe`
- `lib/main.dart` lists recipes and navigates on tap using `Navigator.push`
=== task
Read all three files. In `lib/main.dart`, each `ListTile` currently has no `onTap` handler.

Wire `onTap` on each `ListTile` in `lib/main.dart` to push `DetailScreen(recipe: recipe)` using `Navigator.push(context, MaterialPageRoute(builder: (context) => DetailScreen(recipe: recipe)))`.
=== hint
Add `onTap: () { Navigator.push(context, MaterialPageRoute(builder: (context) => DetailScreen(recipe: recipe))); }` to the `ListTile` in `itemBuilder`.
=== starter
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/recipe.dart';
import 'screens/detail_screen.dart';

void main() {
  runApp(MaterialApp(home: RecipeListScreen()));
}

class RecipeListScreen extends StatelessWidget {
  final recipes = [
    Recipe(title: 'Berry Oatmeal', minutes: 10, steps: 'Simmer oats with berries.'),
    Recipe(title: 'Avocado Toast', minutes: 5, steps: 'Mash avocado on toasted sourdough.'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Recipes')),
      body: ListView.builder(
        itemCount: recipes.length,
        itemBuilder: (context, index) {
          final recipe = recipes[index];
          return ListTile(
            title: Text(recipe.title),
            subtitle: Text('${recipe.minutes} min'),
            // Add onTap to push DetailScreen(recipe: recipe)
          );
        },
      ),
    );
  }
}

==> lib/models/recipe.dart <==
class Recipe {
  final String title;
  final int minutes;
  final String steps;

  const Recipe({
    required this.title,
    required this.minutes,
    required this.steps,
  });
}

==> lib/screens/detail_screen.dart <==
import 'package:flutter/material.dart';
import '../models/recipe.dart';

class DetailScreen extends StatelessWidget {
  final Recipe recipe;

  const DetailScreen({super.key, required this.recipe});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(recipe.title)),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${recipe.minutes} minutes', style: TextStyle(fontWeight: FontWeight.bold)),
            SizedBox(height: 8),
            Text(recipe.steps),
            SizedBox(height: 12),
            ElevatedButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Back'),
            ),
          ],
        ),
      ),
    );
  }
}
=== solution
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/recipe.dart';
import 'screens/detail_screen.dart';

void main() {
  runApp(MaterialApp(home: RecipeListScreen()));
}

class RecipeListScreen extends StatelessWidget {
  final recipes = [
    Recipe(title: 'Berry Oatmeal', minutes: 10, steps: 'Simmer oats with berries.'),
    Recipe(title: 'Avocado Toast', minutes: 5, steps: 'Mash avocado on toasted sourdough.'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Recipes')),
      body: ListView.builder(
        itemCount: recipes.length,
        itemBuilder: (context, index) {
          final recipe = recipes[index];
          return ListTile(
            title: Text(recipe.title),
            subtitle: Text('${recipe.minutes} min'),
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => DetailScreen(recipe: recipe),
                ),
              );
            },
          );
        },
      ),
    );
  }
}

==> lib/models/recipe.dart <==
class Recipe {
  final String title;
  final int minutes;
  final String steps;

  const Recipe({
    required this.title,
    required this.minutes,
    required this.steps,
  });
}

==> lib/screens/detail_screen.dart <==
import 'package:flutter/material.dart';
import '../models/recipe.dart';

class DetailScreen extends StatelessWidget {
  final Recipe recipe;

  const DetailScreen({super.key, required this.recipe});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(recipe.title)),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${recipe.minutes} minutes', style: TextStyle(fontWeight: FontWeight.bold)),
            SizedBox(height: 8),
            Text(recipe.steps),
            SizedBox(height: 12),
            ElevatedButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Back'),
            ),
          ],
        ),
      ),
    );
  }
}
=== tests
expr | Shows recipe list on home route | $route() === "/" && $text().includes("Berry Oatmeal") && $text().includes("Avocado Toast")
expr | Tapping Avocado Toast pushes DetailScreen and Back returns | (await $click("Avocado Toast"), $route() === "/pushed" && $text().includes("Mash avocado on toasted sourdough.")) && (await $click("Back"), $route() === "/" && $text().includes("Berry Oatmeal"))
code | Pushes DetailScreen via MaterialPageRoute | /Navigator\.push[\s\S]*MaterialPageRoute[\s\S]*DetailScreen/
