import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BookOpen, Calendar, User } from "lucide-react";

export default function ArticlesPage() {
  const articles = [
    {
      title: "Decoupling Forms with Dynamic JSON Schemas",
      description: "How our Event registration systems process abstract JSON schemas into styled, validated React controls.",
      date: "2026-05-30",
      author: "Nirajan Dhakal",
      readTime: "5 min read",
    },
    {
      title: "Building Headless Architectures in Next.js",
      description: "An overview of Next.js caching rules, Edge middleware, and MongoDB connections in modern web apps.",
      date: "2026-05-18",
      author: "Amrit Poudel",
      readTime: "7 min read",
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-foreground">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Tech Articles</h1>
        <p className="text-sm text-muted-foreground">
          Articles, tutorials, and development stories shared by the BEE-IT HIVE student community.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {articles.map((art, idx) => (
          <Card key={idx} className="border-border hover:border-foreground/30 transition-all shadow-xs cursor-pointer">
            <CardHeader>
              <div className="flex items-center space-x-3 text-xs text-muted-foreground mb-1">
                <span className="flex items-center"><Calendar className="h-3.5 w-3.5 mr-1" /> {art.date}</span>
                <span>&bull;</span>
                <span>{art.readTime}</span>
              </div>
              <CardTitle className="text-lg font-bold leading-snug">{art.title}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-2 leading-relaxed">
                {art.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/40 mt-4 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center"><User className="h-3.5 w-3.5 mr-1.5" /> By {art.author}</span>
              <span className="font-semibold text-foreground flex items-center">
                Read Article <BookOpen className="ml-1.5 h-3.5 w-3.5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
