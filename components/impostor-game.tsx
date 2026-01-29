"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { themes, getRandomWord, themeLabels, type Theme } from "@/lib/words";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, EyeOff, Users, Play, RotateCcw, ChevronRight, List } from "lucide-react";

type GameState = "setup" | "playing" | "preReveal" | "finished";
type ViewState = "waiting" | "viewing" | "next";

interface Player {
  id: number;
  isImpostor: boolean;
  hasSeen: boolean;
}

export function ImpostorGame() {
  const [gameState, setGameState] = useState<GameState>("setup");
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [selectedTheme, setSelectedTheme] = useState<Theme>("animais");
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [viewState, setViewState] = useState<ViewState>("waiting");
  const [secretWord, setSecretWord] = useState("");

  const startGame = useCallback(() => {
    const word = getRandomWord(selectedTheme);
    setSecretWord(word);

    const impostorIndex = Math.floor(Math.random() * playerCount);
    const newPlayers: Player[] = Array.from({ length: playerCount }, (_, i) => ({
      id: i + 1,
      isImpostor: i === impostorIndex,
      hasSeen: false,
    }));

    setPlayers(newPlayers);
    setCurrentPlayerIndex(0);
    setViewState("waiting");
    setGameState("playing");
  }, [playerCount, selectedTheme]);

  const handleReveal = () => {
    setViewState("viewing");
  };

  const handleNext = () => {
    setPlayers((prev) =>
      prev.map((p, i) =>
        i === currentPlayerIndex ? { ...p, hasSeen: true } : p
      )
    );

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex((prev) => prev + 1);
      setViewState("waiting");
    } else {
      setGameState("preReveal");
    }
  };

  const handleRevealWord = () => {
    setGameState("finished");
  };

  const resetGame = () => {
    setGameState("setup");
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setViewState("waiting");
    setSecretWord("");
  };

  const currentPlayer = players[currentPlayerIndex];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        {gameState === "setup" && (
          <Card className="p-8 shadow-xl border-2 border-primary/20">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground text-balance">
                Jogo do Impostor
              </h1>
              <p className="text-muted-foreground mt-2">
                Descubra quem é o impostor!
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="players" className="text-base font-medium">
                  Número de Jogadores
                </Label>
                <Input
                  id="players"
                  type="number"
                  min={3}
                  max={20}
                  value={playerCount}
                  onChange={(e) =>
                    setPlayerCount(
                      Math.max(3, Math.min(20, parseInt(e.target.value) || 3))
                    )
                  }
                  className="text-lg h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="theme" className="text-base font-medium">
                  Tema
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={selectedTheme}
                    onValueChange={(value) => setSelectedTheme(value as Theme)}
                  >
                    <SelectTrigger className="h-12 text-lg flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(themes) as Theme[]).map((theme) => (
                        <SelectItem key={theme} value={theme} className="text-lg">
                          {themeLabels[theme]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon" className="h-12 w-12 shrink-0 bg-transparent">
                        <List className="w-5 h-5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>
                          Palavras: {themeLabels[selectedTheme]}
                        </DialogTitle>
                      </DialogHeader>
                      <ScrollArea className="h-80 pr-4">
                        <div className="grid grid-cols-2 gap-2">
                          {themes[selectedTheme].map((word, index) => (
                            <div
                              key={index}
                              className="px-3 py-2 bg-muted rounded-lg text-sm text-foreground"
                            >
                              {word}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <Button
                onClick={startGame}
                className="w-full h-14 text-lg font-semibold"
                size="lg"
              >
                <Play className="w-5 h-5 mr-2" />
                Iniciar Jogo
              </Button>
            </div>
          </Card>
        )}

        {gameState === "playing" && currentPlayer && (
          <Card className="p-8 shadow-xl border-2 border-primary/20 overflow-hidden">
            <div className="text-center">
              <div className="mb-6">
                <span className="inline-block px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium">
                  Jogador {currentPlayer.id} de {players.length}
                </span>
              </div>

              {viewState === "waiting" && (
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-muted">
                    <EyeOff className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">
                      Jogador {currentPlayer.id}
                    </h2>
                    <p className="text-muted-foreground">
                      Certifica-te que só tu estás a ver o ecrã
                    </p>
                  </div>
                  <Button
                    onClick={handleReveal}
                    className="w-full h-14 text-lg font-semibold"
                    size="lg"
                  >
                    <Eye className="w-5 h-5 mr-2" />
                    Ver a Minha Palavra
                  </Button>
                </div>
              )}

              {viewState === "viewing" && (
                <div className="space-y-6">
                  <div
                    className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${
                      currentPlayer.isImpostor
                        ? "bg-destructive/10"
                        : "bg-primary/10"
                    }`}
                  >
                    <Eye
                      className={`w-12 h-12 ${
                        currentPlayer.isImpostor
                          ? "text-destructive"
                          : "text-primary"
                      }`}
                    />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      A tua palavra é:
                    </p>
                    <div
                      className={`text-4xl font-bold p-6 rounded-xl ${
                        currentPlayer.isImpostor
                          ? "bg-destructive/10 text-destructive"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {currentPlayer.isImpostor ? "IMPOSTOR" : secretWord}
                    </div>
                    {currentPlayer.isImpostor && (
                      <p className="text-sm text-muted-foreground mt-3">
                        Tu és o impostor! Tenta descobrir a palavra secreta.
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={handleNext}
                    className="w-full h-14 text-lg font-semibold"
                    size="lg"
                  >
                    <ChevronRight className="w-5 h-5 mr-2" />
                    Próximo Jogador
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-center gap-1">
              {players.map((player, index) => (
                <div
                  key={player.id}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index < currentPlayerIndex
                      ? "bg-primary"
                      : index === currentPlayerIndex
                        ? "bg-primary animate-pulse scale-125"
                        : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </Card>
        )}

        {gameState === "preReveal" && (
          <Card className="p-8 shadow-xl border-2 border-primary/20">
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/30">
                <Users className="w-10 h-10 text-accent-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Todos viram a sua palavra!
                </h2>
                <p className="text-muted-foreground">
                  Agora discutam e tentem descobrir quem é o impostor.
                </p>
                <p className="text-muted-foreground mt-2">
                  Quando estiverem prontos, revelem a palavra secreta.
                </p>
              </div>

              <div className="p-6 bg-muted rounded-xl">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-background mb-2">
                  <EyeOff className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium text-foreground">
                  Palavra Oculta
                </p>
              </div>

              <Button
                onClick={handleRevealWord}
                className="w-full h-14 text-lg font-semibold"
                size="lg"
              >
                <Eye className="w-5 h-5 mr-2" />
                Revelar Palavra
              </Button>
            </div>
          </Card>
        )}

        {gameState === "finished" && (
          <Card className="p-8 shadow-xl border-2 border-primary/20">
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/30">
                <span className="text-4xl">🎉</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Todos viram a sua palavra!
                </h2>
                <p className="text-muted-foreground">
                  Agora discutam e descubram quem é o impostor!
                </p>
              </div>

              <div className="p-6 bg-muted rounded-xl">
                <p className="text-sm text-muted-foreground mb-2">
                  A palavra secreta era:
                </p>
                <p className="text-3xl font-bold text-primary">{secretWord}</p>
              </div>

              <Button
                onClick={resetGame}
                className="w-full h-14 text-lg font-semibold"
                size="lg"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Jogar Novamente
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
