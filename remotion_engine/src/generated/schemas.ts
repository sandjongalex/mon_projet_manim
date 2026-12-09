// Generated from official JSON schemas. Do not edit.
export const commonSchema = {
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://alextech.example/contracts/1.0.0/common.schema.json",
  "$defs": {
    "id": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
    },
    "path": {
      "type": "string",
      "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
    },
    "mode": {
      "enum": [
        "silent",
        "music_only",
        "narrated"
      ]
    },
    "format": {
      "type": "object",
      "properties": {
        "width": {
          "type": "integer",
          "minimum": 2,
          "maximum": 7680
        },
        "height": {
          "type": "integer",
          "minimum": 2,
          "maximum": 7680
        },
        "fps": {
          "type": "integer",
          "minimum": 1,
          "maximum": 120
        }
      },
      "required": [
        "width",
        "height",
        "fps"
      ],
      "additionalProperties": false
    },
    "word": {
      "type": "object",
      "properties": {
        "word": {
          "type": "string",
          "minLength": 1
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        }
      },
      "required": [
        "word",
        "start_ms",
        "end_ms"
      ],
      "additionalProperties": false
    },
    "track": {
      "type": "object",
      "properties": {
        "track_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "kind": {
          "enum": [
            "narration",
            "music",
            "sound_effect"
          ]
        },
        "path": {
          "type": "string",
          "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        },
        "license_reference": {
          "type": "string",
          "minLength": 1
        },
        "words": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "word": {
                "type": "string",
                "minLength": 1
              },
              "start_ms": {
                "type": "integer",
                "minimum": 0,
                "maximum": 86400000
              },
              "end_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              }
            },
            "required": [
              "word",
              "start_ms",
              "end_ms"
            ],
            "additionalProperties": false
          }
        },
        "scene_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "segment_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        }
      },
      "required": [
        "track_id",
        "kind",
        "path",
        "start_ms",
        "end_ms",
        "license_reference"
      ],
      "additionalProperties": false,
      "allOf": [
        {
          "if": {
            "properties": {
              "kind": {
                "const": "narration"
              }
            }
          },
          "then": {
            "required": [
              "scene_id",
              "segment_id"
            ]
          },
          "else": {
            "not": {
              "anyOf": [
                {
                  "required": [
                    "words"
                  ]
                },
                {
                  "required": [
                    "segment_id"
                  ]
                },
                {
                  "required": [
                    "scene_id"
                  ]
                }
              ]
            }
          }
        }
      ]
    },
    "event": {
      "type": "object",
      "properties": {
        "event_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "scene_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "event_type": {
          "enum": [
            "educational_text",
            "speech_caption",
            "animation",
            "media",
            "transition",
            "visual_effect",
            "narration",
            "music",
            "sound_effect"
          ]
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        },
        "target_reference": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        }
      },
      "required": [
        "event_id",
        "scene_id",
        "event_type",
        "start_ms",
        "end_ms",
        "target_reference"
      ],
      "additionalProperties": false
    },
    "educational_text": {
      "type": "object",
      "properties": {
        "text_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "content": {
          "type": "string",
          "minLength": 1
        },
        "content_type": {
          "enum": [
            "plain",
            "numeric",
            "formula",
            "code"
          ]
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        },
        "animations": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "type": {
                "enum": [
                  "appear",
                  "typewriter",
                  "highlight",
                  "position",
                  "scale",
                  "fade"
                ]
              },
              "duration_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              },
              "words": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "from": {
                "type": "array",
                "items": {
                  "type": "number"
                },
                "minItems": 1,
                "maxItems": 2
              },
              "to": {
                "type": "array",
                "items": {
                  "type": "number"
                },
                "minItems": 1,
                "maxItems": 2
              }
            },
            "required": [
              "type",
              "duration_ms"
            ],
            "additionalProperties": false,
            "allOf": [
              {
                "if": {
                  "properties": {
                    "type": {
                      "const": "highlight"
                    }
                  }
                },
                "then": {
                  "required": [
                    "words"
                  ],
                  "properties": {
                    "words": {
                      "minItems": 1
                    }
                  }
                }
              },
              {
                "if": {
                  "properties": {
                    "type": {
                      "enum": [
                        "position",
                        "scale",
                        "fade"
                      ]
                    }
                  }
                },
                "then": {
                  "required": [
                    "from",
                    "to"
                  ]
                }
              },
              {
                "if": {
                  "properties": {
                    "type": {
                      "const": "position"
                    }
                  }
                },
                "then": {
                  "properties": {
                    "from": {
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "to": {
                      "minItems": 2,
                      "maxItems": 2
                    }
                  }
                }
              },
              {
                "if": {
                  "properties": {
                    "type": {
                      "enum": [
                        "scale",
                        "fade"
                      ]
                    }
                  }
                },
                "then": {
                  "properties": {
                    "from": {
                      "minItems": 1,
                      "maxItems": 1
                    },
                    "to": {
                      "minItems": 1,
                      "maxItems": 1
                    }
                  }
                }
              },
              {
                "if": {
                  "properties": {
                    "type": {
                      "const": "fade"
                    }
                  }
                },
                "then": {
                  "properties": {
                    "from": {
                      "items": {
                        "minimum": 0,
                        "maximum": 1
                      }
                    },
                    "to": {
                      "items": {
                        "minimum": 0,
                        "maximum": 1
                      }
                    }
                  }
                }
              },
              {
                "if": {
                  "properties": {
                    "type": {
                      "const": "scale"
                    }
                  }
                },
                "then": {
                  "properties": {
                    "from": {
                      "items": {
                        "exclusiveMinimum": 0
                      }
                    },
                    "to": {
                      "items": {
                        "exclusiveMinimum": 0
                      }
                    }
                  }
                }
              }
            ]
          }
        }
      },
      "required": [
        "text_id",
        "content",
        "content_type",
        "start_ms",
        "end_ms",
        "animations"
      ],
      "additionalProperties": false
    },
    "speech_caption": {
      "type": "object",
      "properties": {
        "caption_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "narration_track_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "content": {
          "type": "string",
          "minLength": 1
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        },
        "words": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "word": {
                "type": "string",
                "minLength": 1
              },
              "start_ms": {
                "type": "integer",
                "minimum": 0,
                "maximum": 86400000
              },
              "end_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              }
            },
            "required": [
              "word",
              "start_ms",
              "end_ms"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "caption_id",
        "narration_track_id",
        "content",
        "start_ms",
        "end_ms"
      ],
      "additionalProperties": false
    },
    "scene": {
      "type": "object",
      "properties": {
        "scene_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "pedagogical_role": {
          "type": "string",
          "minLength": 1
        },
        "duration_policy": {
          "enum": [
            "fixed",
            "content",
            "narration"
          ]
        },
        "duration_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        },
        "padding_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "educational_texts": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "text_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "content": {
                "type": "string",
                "minLength": 1
              },
              "content_type": {
                "enum": [
                  "plain",
                  "numeric",
                  "formula",
                  "code"
                ]
              },
              "start_ms": {
                "type": "integer",
                "minimum": 0,
                "maximum": 86400000
              },
              "end_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              },
              "animations": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "enum": [
                        "appear",
                        "typewriter",
                        "highlight",
                        "position",
                        "scale",
                        "fade"
                      ]
                    },
                    "duration_ms": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 86400000
                    },
                    "words": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "from": {
                      "type": "array",
                      "items": {
                        "type": "number"
                      },
                      "minItems": 1,
                      "maxItems": 2
                    },
                    "to": {
                      "type": "array",
                      "items": {
                        "type": "number"
                      },
                      "minItems": 1,
                      "maxItems": 2
                    }
                  },
                  "required": [
                    "type",
                    "duration_ms"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "text_id",
              "content",
              "content_type",
              "start_ms",
              "end_ms",
              "animations"
            ],
            "additionalProperties": false
          }
        },
        "events": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "event_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "event_type": {
                "enum": [
                  "educational_text",
                  "speech_caption",
                  "animation",
                  "media",
                  "transition",
                  "visual_effect",
                  "narration",
                  "music",
                  "sound_effect"
                ]
              },
              "target_reference": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "start_ms": {
                "type": "integer",
                "minimum": 0,
                "maximum": 86400000
              },
              "end_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              }
            },
            "required": [
              "event_id",
              "event_type",
              "target_reference",
              "start_ms",
              "end_ms"
            ],
            "additionalProperties": false
          }
        },
        "narration_segments": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "segment_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "text": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "segment_id",
              "text"
            ],
            "additionalProperties": false
          }
        },
        "media_requirements": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "asset_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "description": {
                "type": "string",
                "minLength": 1
              },
              "kind": {
                "enum": [
                  "image",
                  "video",
                  "music",
                  "sound_effect"
                ]
              }
            },
            "required": [
              "asset_id",
              "description",
              "kind"
            ],
            "additionalProperties": false
          }
        },
        "animation_requests": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "animation_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "description": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "animation_id",
              "description"
            ],
            "additionalProperties": false
          }
        },
        "transitions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "transition_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "kind": {
                "enum": [
                  "cut",
                  "fade",
                  "slide",
                  "crossfade"
                ]
              },
              "duration_ms": {
                "type": "integer",
                "minimum": 1,
                "maximum": 86400000
              }
            },
            "required": [
              "transition_id",
              "kind",
              "duration_ms"
            ],
            "additionalProperties": false
          }
        },
        "visual_effects": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "effect_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "kind": {
                "enum": [
                  "highlight",
                  "zoom",
                  "pulse",
                  "fade"
                ]
              },
              "description": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "effect_id",
              "kind",
              "description"
            ],
            "additionalProperties": false
          }
        },
        "audio_cues": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "cue_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "asset_id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
              },
              "kind": {
                "enum": [
                  "music",
                  "sound_effect"
                ]
              }
            },
            "required": [
              "cue_id",
              "asset_id",
              "kind"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "scene_id",
        "pedagogical_role",
        "duration_policy",
        "educational_texts",
        "events"
      ],
      "additionalProperties": false,
      "allOf": [
        {
          "if": {
            "properties": {
              "duration_policy": {
                "const": "fixed"
              }
            }
          },
          "then": {
            "required": [
              "duration_ms"
            ],
            "not": {
              "required": [
                "padding_ms"
              ]
            }
          }
        },
        {
          "if": {
            "properties": {
              "duration_policy": {
                "const": "narration"
              }
            }
          },
          "then": {
            "required": [
              "narration_segments"
            ],
            "properties": {
              "narration_segments": {
                "minItems": 1
              }
            },
            "not": {
              "required": [
                "duration_ms"
              ]
            }
          }
        },
        {
          "if": {
            "properties": {
              "duration_policy": {
                "const": "content"
              }
            }
          },
          "then": {
            "not": {
              "required": [
                "duration_ms"
              ]
            },
            "anyOf": [
              {
                "properties": {
                  "events": {
                    "minItems": 1
                  }
                }
              },
              {
                "properties": {
                  "educational_texts": {
                    "minItems": 1
                  }
                }
              }
            ]
          }
        }
      ]
    },
    "scene_time": {
      "type": "object",
      "properties": {
        "scene_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "start_ms": {
          "type": "integer",
          "minimum": 0,
          "maximum": 86400000
        },
        "end_ms": {
          "type": "integer",
          "minimum": 1,
          "maximum": 86400000
        }
      },
      "required": [
        "scene_id",
        "start_ms",
        "end_ms"
      ],
      "additionalProperties": false
    },
    "qc_result": {
      "type": "object",
      "properties": {
        "check_id": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
        },
        "status": {
          "enum": [
            "pass",
            "fail",
            "not_applicable"
          ]
        },
        "detail": {
          "type": "string",
          "minLength": 1
        }
      },
      "required": [
        "check_id",
        "status",
        "detail"
      ],
      "additionalProperties": false
    }
  }
};

export const schemas = {
  "project": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/project.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ],
        "default": "silent"
      },
      "title": {
        "type": "string",
        "minLength": 1
      },
      "video": {
        "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/format"
      },
      "audio": {
        "type": "object",
        "properties": {
          "narration": {
            "type": "boolean"
          },
          "music": {
            "type": "boolean"
          },
          "sound_effects": {
            "type": "boolean"
          },
          "voice": {
            "type": "object",
            "properties": {
              "provider": {
                "type": "string",
                "minLength": 1
              },
              "voice_id": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "provider",
              "voice_id"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "narration",
          "music",
          "sound_effects"
        ],
        "additionalProperties": false
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "title",
      "video",
      "audio"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "audio": {
              "properties": {
                "narration": {
                  "const": false
                },
                "music": {
                  "const": false
                },
                "sound_effects": {
                  "const": false
                }
              },
              "not": {
                "required": [
                  "voice"
                ]
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "audio": {
              "properties": {
                "narration": {
                  "const": false
                }
              },
              "not": {
                "required": [
                  "voice"
                ]
              },
              "anyOf": [
                {
                  "properties": {
                    "music": {
                      "const": true
                    }
                  }
                },
                {
                  "properties": {
                    "sound_effects": {
                      "const": true
                    }
                  }
                }
              ]
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "narrated"
            }
          }
        },
        "then": {
          "properties": {
            "audio": {
              "properties": {
                "narration": {
                  "const": true
                }
              },
              "required": [
                "voice"
              ]
            }
          }
        }
      }
    ]
  },
  "script": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/script.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "scenes": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/scene"
        },
        "minItems": 1
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "scenes"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "scenes": {
              "items": {
                "properties": {
                  "duration_policy": {
                    "not": {
                      "const": "narration"
                    }
                  },
                  "narration_segments": {
                    "maxItems": 0
                  },
                  "events": {
                    "items": {
                      "properties": {
                        "event_type": {
                          "not": {
                            "enum": [
                              "narration",
                              "music",
                              "sound_effect",
                              "speech_caption"
                            ]
                          }
                        }
                      }
                    }
                  },
                  "audio_cues": {
                    "maxItems": 0
                  }
                }
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "scenes": {
              "items": {
                "properties": {
                  "duration_policy": {
                    "not": {
                      "const": "narration"
                    }
                  },
                  "narration_segments": {
                    "maxItems": 0
                  },
                  "events": {
                    "items": {
                      "properties": {
                        "event_type": {
                          "not": {
                            "enum": [
                              "narration",
                              "speech_caption"
                            ]
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  },
  "timeline": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/timeline.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "total_duration_ms": {
        "type": "integer",
        "minimum": 1,
        "maximum": 86400000
      },
      "fps": {
        "type": "integer",
        "minimum": 1,
        "maximum": 120
      },
      "frame_count": {
        "type": "integer",
        "minimum": 1,
        "maximum": 10368000
      },
      "scenes": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/scene_time"
        },
        "minItems": 1
      },
      "events": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/event"
        }
      },
      "audio_tracks": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/track"
        }
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "total_duration_ms",
      "fps",
      "frame_count",
      "scenes",
      "events"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "audio_tracks": {
              "maxItems": 0
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "required": [
            "audio_tracks"
          ],
          "properties": {
            "audio_tracks": {
              "minItems": 1,
              "items": {
                "properties": {
                  "kind": {
                    "enum": [
                      "music",
                      "sound_effect"
                    ]
                  }
                }
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "narrated"
            }
          }
        },
        "then": {
          "required": [
            "audio_tracks"
          ],
          "properties": {
            "audio_tracks": {
              "contains": {
                "properties": {
                  "kind": {
                    "const": "narration"
                  }
                }
              },
              "minItems": 1
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "events": {
              "items": {
                "properties": {
                  "event_type": {
                    "not": {
                      "enum": [
                        "narration",
                        "music",
                        "sound_effect",
                        "speech_caption"
                      ]
                    }
                  }
                }
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "events": {
              "items": {
                "properties": {
                  "event_type": {
                    "not": {
                      "enum": [
                        "narration",
                        "speech_caption"
                      ]
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  },
  "captions": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/captions.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "educational_texts": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/educational_text"
        }
      },
      "speech_captions": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/speech_caption"
        }
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "educational_texts"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "speech_captions": {
              "maxItems": 0
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "speech_captions": {
              "maxItems": 0
            }
          }
        }
      }
    ]
  },
  "render_manifest": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/render_manifest.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "composition_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "video": {
        "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/format"
      },
      "timeline_path": {
        "type": "string",
        "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
      },
      "total_duration_ms": {
        "type": "integer",
        "minimum": 1,
        "maximum": 86400000
      },
      "frame_count": {
        "type": "integer",
        "minimum": 1,
        "maximum": 10368000
      },
      "events": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/event"
        }
      },
      "audio_tracks": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/track"
        }
      },
      "output_path": {
        "type": "string",
        "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
      },
      "media_manifest_path": {
        "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/path"
      },
      "animation_manifest_path": {
        "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/path"
      },
      "captions_path": {
        "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/path"
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "composition_id",
      "video",
      "timeline_path",
      "total_duration_ms",
      "frame_count",
      "events",
      "output_path",
      "media_manifest_path",
      "animation_manifest_path",
      "captions_path"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "audio_tracks": {
              "maxItems": 0
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "required": [
            "audio_tracks"
          ],
          "properties": {
            "audio_tracks": {
              "minItems": 1,
              "items": {
                "properties": {
                  "kind": {
                    "enum": [
                      "music",
                      "sound_effect"
                    ]
                  }
                }
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "narrated"
            }
          }
        },
        "then": {
          "required": [
            "audio_tracks"
          ],
          "properties": {
            "audio_tracks": {
              "contains": {
                "properties": {
                  "kind": {
                    "const": "narration"
                  }
                }
              },
              "minItems": 1
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "events": {
              "items": {
                "properties": {
                  "event_type": {
                    "not": {
                      "enum": [
                        "narration",
                        "music",
                        "sound_effect",
                        "speech_caption"
                      ]
                    }
                  }
                }
              }
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "events": {
              "items": {
                "properties": {
                  "event_type": {
                    "not": {
                      "enum": [
                        "narration",
                        "speech_caption"
                      ]
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  },
  "qc_report": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/qc_report.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "status": {
        "enum": [
          "pass",
          "fail"
        ]
      },
      "checks": {
        "type": "array",
        "items": {
          "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/qc_result"
        },
        "minItems": 1
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "status",
      "checks"
    ],
    "additionalProperties": false,
    "allOf": [
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "silent"
            }
          }
        },
        "then": {
          "properties": {
            "checks": {
              "allOf": [
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "video"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio_license"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "narration"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "speech_sync"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                }
              ]
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "music_only"
            }
          }
        },
        "then": {
          "properties": {
            "checks": {
              "allOf": [
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "video"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio_license"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "narration"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "speech_sync"
                      },
                      "status": {
                        "enum": [
                          "not_applicable"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                }
              ]
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "production_mode": {
              "const": "narrated"
            }
          }
        },
        "then": {
          "properties": {
            "checks": {
              "allOf": [
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "video"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "audio_license"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "narration"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                },
                {
                  "contains": {
                    "properties": {
                      "check_id": {
                        "const": "speech_sync"
                      },
                      "status": {
                        "enum": [
                          "pass",
                          "fail"
                        ]
                      }
                    },
                    "required": [
                      "check_id",
                      "status"
                    ]
                  },
                  "minContains": 1,
                  "maxContains": 1
                }
              ]
            }
          }
        }
      },
      {
        "if": {
          "properties": {
            "checks": {
              "contains": {
                "properties": {
                  "status": {
                    "const": "fail"
                  }
                },
                "required": [
                  "status"
                ]
              }
            }
          }
        },
        "then": {
          "properties": {
            "status": {
              "const": "fail"
            }
          }
        },
        "else": {
          "properties": {
            "status": {
              "const": "pass"
            }
          }
        }
      }
    ]
  },
  "media_manifest": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/media_manifest.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "assets": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "asset_id": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
            },
            "path": {
              "type": "string",
              "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
            },
            "kind": {
              "enum": [
                "image",
                "video",
                "music",
                "sound_effect"
              ]
            },
            "source": {
              "type": "string",
              "minLength": 1
            },
            "license_reference": {
              "type": "string",
              "minLength": 1
            },
            "attribution": {
              "type": "string",
              "minLength": 1
            }
          },
          "required": [
            "asset_id",
            "path",
            "kind",
            "source",
            "license_reference",
            "attribution"
          ],
          "additionalProperties": false
        }
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "assets"
    ],
    "additionalProperties": false
  },
  "animation_manifest": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://alextech.example/contracts/1.0.0/animation_manifest.schema.json",
    "type": "object",
    "properties": {
      "schema_version": {
        "const": "1.0.0"
      },
      "project_id": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
      },
      "production_mode": {
        "enum": [
          "silent",
          "music_only",
          "narrated"
        ]
      },
      "animations": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "animation_id": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9_-]*$"
            },
            "path": {
              "type": "string",
              "pattern": "^(?!/)(?![A-Za-z]:)(?!.*\\\\)(?!.*(?:^|/)\\.\\.(?:/|$))[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
            },
            "duration_ms": {
              "type": "integer",
              "minimum": 1,
              "maximum": 86400000
            },
            "video": {
              "$ref": "https://alextech.example/contracts/1.0.0/common.schema.json#/$defs/format"
            },
            "alpha": {
              "type": "boolean"
            }
          },
          "required": [
            "animation_id",
            "path",
            "duration_ms",
            "video",
            "alpha"
          ],
          "additionalProperties": false
        }
      }
    },
    "required": [
      "schema_version",
      "project_id",
      "production_mode",
      "animations"
    ],
    "additionalProperties": false
  }
};

export const versions = {
  "project": "1.0.0",
  "script": "1.0.0",
  "timeline": "1.0.0",
  "captions": "1.0.0",
  "render_manifest": "1.0.0",
  "qc_report": "1.0.0",
  "media_manifest": "1.0.0",
  "animation_manifest": "1.0.0"
};
