---
title: Final Challenge: Profile Editor
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a complete **Profile Editor** combining multiple `TextEditingController`s, a `Switch`, form actions (`Save Profile`, `Reset`), and a live `Card` preview.
=== task
Implement `ProfileEditorPage` (`StatefulWidget`) with:
- `nameController = TextEditingController(text: 'Sam')`
- `bioController = TextEditingController(text: 'Mobile Dev')`
- `String savedName = 'Sam';`, `String savedBio = 'Mobile Dev';`, `bool isPublic = true;`

Inside `Scaffold(appBar: AppBar(title: Text('Edit Profile')), body: Column(...))`:
1. `TextField(controller: nameController, decoration: InputDecoration(hintText: 'Display name'))`
2. `TextField(controller: bioController, decoration: InputDecoration(hintText: 'Short bio'))`
3. A `Row` with `Text('Public Profile')` and `Switch(value: isPublic, onChanged: (v) => setState(() => isPublic = v))`
4. A `Row` with:
   - `ElevatedButton` labeled `Text('Save Profile')`: copies trimmed controller values into `savedName` and `savedBio` (when non-empty) inside `setState`
   - `TextButton` labeled `Text('Reset')`: resets `savedName = 'Sam'`, `savedBio = 'Mobile Dev'`, `isPublic = true`, `nameController.text = 'Sam'`, and `bioController.text = 'Mobile Dev'` inside `setState`
5. A preview `Card` with `ListTile(leading: CircleAvatar(child: Text(savedName[0])), title: Text(savedName), subtitle: Text(savedBio), trailing: Chip(label: Text(isPublic ? 'Public' : 'Private')))`
=== hint
Remember `savedName[0]` gives the first character for `CircleAvatar` when `savedName` is non-empty!
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: ProfileEditorPage()));
}

class ProfileEditorPage extends StatefulWidget {
  @override
  State<ProfileEditorPage> createState() => _ProfileEditorPageState();
}

class _ProfileEditorPageState extends State<ProfileEditorPage> {
  final nameController = TextEditingController(text: 'Sam');
  final bioController = TextEditingController(text: 'Mobile Dev');
  String savedName = 'Sam';
  String savedBio = 'Mobile Dev';
  bool isPublic = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Edit Profile')),
      // Build TextFields, Switch, Save/Reset buttons, and preview Card
      body: SizedBox(),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: ProfileEditorPage()));
}

class ProfileEditorPage extends StatefulWidget {
  @override
  State<ProfileEditorPage> createState() => _ProfileEditorPageState();
}

class _ProfileEditorPageState extends State<ProfileEditorPage> {
  final nameController = TextEditingController(text: 'Sam');
  final bioController = TextEditingController(text: 'Mobile Dev');
  String savedName = 'Sam';
  String savedBio = 'Mobile Dev';
  bool isPublic = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Edit Profile')),
      body: Column(
        children: [
          TextField(
            controller: nameController,
            decoration: InputDecoration(hintText: 'Display name'),
          ),
          SizedBox(height: 8),
          TextField(
            controller: bioController,
            decoration: InputDecoration(hintText: 'Short bio'),
          ),
          Row(
            children: [
              Text('Public Profile'),
              Switch(
                value: isPublic,
                onChanged: (v) => setState(() => isPublic = v),
              ),
            ],
          ),
          Row(
            children: [
              ElevatedButton(
                onPressed: () {
                  final nextName = nameController.text.trim();
                  final nextBio = bioController.text.trim();
                  if (nextName.isEmpty || nextBio.isEmpty) return;
                  setState(() {
                    savedName = nextName;
                    savedBio = nextBio;
                  });
                },
                child: Text('Save Profile'),
              ),
              TextButton(
                onPressed: () {
                  setState(() {
                    savedName = 'Sam';
                    savedBio = 'Mobile Dev';
                    isPublic = true;
                    nameController.text = 'Sam';
                    bioController.text = 'Mobile Dev';
                  });
                },
                child: Text('Reset'),
              ),
            ],
          ),
          Card(
            child: ListTile(
              leading: CircleAvatar(child: Text(savedName[0])),
              title: Text(savedName),
              subtitle: Text(savedBio),
              trailing: Chip(label: Text(isPublic ? 'Public' : 'Private')),
            ),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with Sam, Mobile Dev, and Public badge | $text().includes("Sam") && $text().includes("Mobile Dev") && $text().includes("Public")
expr | Editing fields and saving updates preview Card | (await $type("Display name", "Alex"), await $type("Short bio", "Flutter Engineer"), await $click("Save Profile"), $text().includes("Alex") && $text().includes("Flutter Engineer"))
expr | Toggling Switch updates chip to Private and Reset restores Sam | (await $click("[data-widget='Switch']"), $text().includes("Private")) && (await $type("Display name", "Temp"), await $click("Save Profile"), await $click("Reset"), $text().includes("Sam") && $text().includes("Public"))
code | Uses two TextEditingControllers and Switch | /TextEditingController[\s\S]*TextEditingController[\s\S]*Switch/
