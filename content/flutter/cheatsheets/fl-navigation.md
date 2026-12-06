## Navigation & Async Data
- **Push & pop**: `Navigator.push(context, MaterialPageRoute(builder: (context) => DetailScreen()))` and `Navigator.pop(context)`.
- **Named routes**: Define `MaterialApp(initialRoute: '/', routes: {'/': (ctx) => Home(), '/settings': (ctx) => Settings()})` and call `Navigator.pushNamed(context, '/settings')`.
- **`FutureBuilder`**: `FutureBuilder(future: fetchData(), builder: (context, snapshot) { if (snapshot.hasError) ...; if (!snapshot.hasData) ...; return Text(snapshot.data); })`.
