"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class WebGLCanvasBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(112,0,255,0.22),rgba(8,13,28,0.65)_50%,#050508_100%)]" />
        )
      );
    }
    return this.props.children;
  }
}
