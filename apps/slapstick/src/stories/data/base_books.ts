export default [
	{
		"id": 0,
		"payoutMultiplier": 0,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "C",
							"prize": 5
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					1,
					4,
					41
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "finalWin",
				"amount": 0
			}
		],
		"criteria": "0",
		"baseGameWins": 0.0,
		"freeGameWins": 0.0
	},
	{
		"id": 1,
		"payoutMultiplier": 0,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "C",
							"prize": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "C",
							"prize": 2
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					30,
					12,
					4
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "finalWin",
				"amount": 0
			}
		],
		"criteria": "0",
		"baseGameWins": 0.0,
		"freeGameWins": 0.0
	},
	{
		"id": 2,
		"payoutMultiplier": 0,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "C",
							"prize": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "C",
							"prize": 2
						},
						{
							"name": "C",
							"prize": 2
						}
					]
				],
				"paddingPositions": [
					61,
					10,
					57
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "finalWin",
				"amount": 0
			}
		],
		"criteria": "0",
		"baseGameWins": 0.0,
		"freeGameWins": 0.0
	},
	{
		"id": 3,
		"payoutMultiplier": 200,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					2,
					48,
					0
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "winInfo",
				"totalWin": 200,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 1,
							"winWithoutMult": 200,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 2,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 3,
				"type": "setTotalWin",
				"amount": 200
			},
			{
				"index": 4,
				"type": "finalWin",
				"amount": 200
			}
		],
		"criteria": "line2",
		"baseGameWins": 2.0,
		"freeGameWins": 0.0
	},
	{
		"id": 4,
		"payoutMultiplier": 200,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "C",
							"prize": 1
						}
					]
				],
				"paddingPositions": [
					62,
					49,
					62
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "pieGag",
				"positions": [
					{
						"reel": 1,
						"row": 2
					}
				]
			},
			{
				"index": 2,
				"type": "winInfo",
				"totalWin": 200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 100,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 1,
							"winWithoutMult": 100,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 100,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 1,
							"winWithoutMult": 100,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 3,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 4,
				"type": "setTotalWin",
				"amount": 200
			},
			{
				"index": 5,
				"type": "finalWin",
				"amount": 200
			}
		],
		"criteria": "line2",
		"baseGameWins": 2.0,
		"freeGameWins": 0.0
	},
	{
		"id": 5,
		"payoutMultiplier": 200,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					20,
					49,
					38
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "pieGag",
				"positions": [
					{
						"reel": 0,
						"row": 3
					}
				]
			},
			{
				"index": 2,
				"type": "winInfo",
				"totalWin": 200,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 1,
							"winWithoutMult": 200,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 3,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 4,
				"type": "setTotalWin",
				"amount": 200
			},
			{
				"index": 5,
				"type": "finalWin",
				"amount": 200
			}
		],
		"criteria": "line2",
		"baseGameWins": 2.0,
		"freeGameWins": 0.0
	},
	{
		"id": 6,
		"payoutMultiplier": 5900,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "C",
							"prize": 3
						},
						{
							"name": "C",
							"prize": 2
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "C",
							"prize": 5
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					53,
					6,
					3
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "holdStart",
				"coins": [
					{
						"reel": 0,
						"row": 3,
						"value": 1,
						"kind": "coin"
					},
					{
						"reel": 1,
						"row": 2,
						"value": 3,
						"kind": "coin"
					},
					{
						"reel": 1,
						"row": 3,
						"value": 2,
						"kind": "coin"
					},
					{
						"reel": 2,
						"row": 2,
						"value": 5,
						"kind": "coin"
					}
				],
				"respins": 3
			},
			{
				"index": 3,
				"type": "holdRespin",
				"newCoins": [
					{
						"reel": 2,
						"row": 3,
						"value": 1,
						"kind": "coin"
					}
				],
				"respinsLeft": 3
			},
			{
				"index": 4,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 2
			},
			{
				"index": 5,
				"type": "holdRespin",
				"newCoins": [
					{
						"reel": 0,
						"row": 1,
						"value": 0,
						"kind": "projectionist"
					},
					{
						"reel": 2,
						"row": 1,
						"value": 5,
						"kind": "coin"
					}
				],
				"respinsLeft": 3
			},
			{
				"index": 6,
				"type": "projectionist",
				"reel": 0,
				"row": 1,
				"collected": [
					{
						"reel": 0,
						"row": 3,
						"value": 1
					},
					{
						"reel": 1,
						"row": 2,
						"value": 3
					},
					{
						"reel": 1,
						"row": 3,
						"value": 2
					},
					{
						"reel": 2,
						"row": 1,
						"value": 5
					},
					{
						"reel": 2,
						"row": 2,
						"value": 5
					},
					{
						"reel": 2,
						"row": 3,
						"value": 1
					}
				],
				"value": 17
			},
			{
				"index": 7,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 2
			},
			{
				"index": 8,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 1
			},
			{
				"index": 9,
				"type": "holdRespin",
				"newCoins": [
					{
						"reel": 1,
						"row": 1,
						"value": 3,
						"kind": "doubleFeature"
					}
				],
				"respinsLeft": 3
			},
			{
				"index": 10,
				"type": "doubleFeature",
				"reel": 1,
				"row": 1,
				"targets": [
					{
						"reel": 0,
						"row": 1,
						"from": 17,
						"to": 34
					},
					{
						"reel": 2,
						"row": 1,
						"from": 5,
						"to": 10
					}
				]
			},
			{
				"index": 11,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 2
			},
			{
				"index": 12,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 1
			},
			{
				"index": 13,
				"type": "holdRespin",
				"newCoins": [],
				"respinsLeft": 0
			},
			{
				"index": 14,
				"type": "holdEnd",
				"coins": [
					{
						"reel": 0,
						"row": 1,
						"value": 34,
						"kind": "projectionist"
					},
					{
						"reel": 0,
						"row": 3,
						"value": 1,
						"kind": "coin"
					},
					{
						"reel": 1,
						"row": 1,
						"value": 3,
						"kind": "doubleFeature"
					},
					{
						"reel": 1,
						"row": 2,
						"value": 3,
						"kind": "coin"
					},
					{
						"reel": 1,
						"row": 3,
						"value": 2,
						"kind": "coin"
					},
					{
						"reel": 2,
						"row": 1,
						"value": 10,
						"kind": "coin"
					},
					{
						"reel": 2,
						"row": 2,
						"value": 5,
						"kind": "coin"
					},
					{
						"reel": 2,
						"row": 3,
						"value": 1,
						"kind": "coin"
					}
				],
				"coinTotal": 5900,
				"fullHouse": 0,
				"doubled": false,
				"amount": 5900
			},
			{
				"index": 15,
				"type": "setWin",
				"amount": 5900,
				"winLevel": 8
			},
			{
				"index": 16,
				"type": "setTotalWin",
				"amount": 5900
			},
			{
				"index": 17,
				"type": "finalWin",
				"amount": 5900
			}
		],
		"criteria": "hold",
		"baseGameWins": 0.0,
		"freeGameWins": 59.0
	},
	{
		"id": 7,
		"payoutMultiplier": 1000,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "C",
							"prize": 1
						}
					],
					[
						{
							"name": "C",
							"prize": 3
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					33,
					4,
					66
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "pieGag",
				"positions": [
					{
						"reel": 2,
						"row": 1
					}
				]
			},
			{
				"index": 2,
				"type": "winInfo",
				"totalWin": 1000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 1,
							"winWithoutMult": 1000,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 3,
				"type": "setWin",
				"amount": 1000,
				"winLevel": 5
			},
			{
				"index": 4,
				"type": "setTotalWin",
				"amount": 1000
			},
			{
				"index": 5,
				"type": "finalWin",
				"amount": 1000
			}
		],
		"criteria": "basegame",
		"baseGameWins": 10.0,
		"freeGameWins": 0.0
	},
	{
		"id": 8,
		"payoutMultiplier": 5000,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "C",
							"prize": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					10,
					47,
					45
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 1,
				"type": "pieGag",
				"positions": [
					{
						"reel": 1,
						"row": 1
					},
					{
						"reel": 2,
						"row": 1
					}
				]
			},
			{
				"index": 2,
				"type": "winInfo",
				"totalWin": 5000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 5000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 1,
							"winWithoutMult": 5000,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 3,
				"type": "setWin",
				"amount": 5000,
				"winLevel": 8
			},
			{
				"index": 4,
				"type": "setTotalWin",
				"amount": 5000
			},
			{
				"index": 5,
				"type": "finalWin",
				"amount": 5000
			}
		],
		"criteria": "basegame",
		"baseGameWins": 50.0,
		"freeGameWins": 0.0
	},
	{
		"id": 9,
		"payoutMultiplier": 1200,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					1,
					53,
					40
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 1
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					19,
					64,
					4
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 6,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 7,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					32,
					1,
					45
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 8,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 9,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 10,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 11,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					49,
					60,
					8
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 12,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 13,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 14,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					26,
					0,
					62
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 15,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 16,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 17,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 18,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					11,
					54,
					37
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 19,
				"type": "winInfo",
				"totalWin": 1200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 20,
				"type": "setWin",
				"amount": 1200,
				"winLevel": 5
			},
			{
				"index": 21,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 22,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 10
			},
			{
				"index": 23,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					61,
					46,
					66
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 10
			},
			{
				"index": 26,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						}
					]
				],
				"paddingPositions": [
					66,
					66,
					3
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 27,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 28,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 29,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 10
			},
			{
				"index": 30,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					63,
					54,
					54
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 10
			},
			{
				"index": 33,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					54,
					24,
					51
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 10
			},
			{
				"index": 36,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					43,
					31,
					25
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 37,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 38,
				"type": "freeSpinEnd",
				"amount": 1200,
				"winLevel": 4
			},
			{
				"index": 39,
				"type": "finalWin",
				"amount": 1200
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 12.0
	},
	{
		"id": 10,
		"payoutMultiplier": 2900,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					32,
					52,
					40
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 3
					},
					{
						"reel": 2,
						"row": 1
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					50,
					27,
					18
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 6,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 7,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					7,
					23,
					20
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 8,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 9,
				"type": "winInfo",
				"totalWin": 400,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 10,
				"type": "setWin",
				"amount": 400,
				"winLevel": 4
			},
			{
				"index": 11,
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 12,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 13,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					58,
					59,
					41
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 14,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 15,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 16,
				"type": "setTotalWin",
				"amount": 1000
			},
			{
				"index": 17,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 18,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					2,
					24,
					27
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 19,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 20,
				"type": "winInfo",
				"totalWin": 300,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 21,
				"type": "setWin",
				"amount": 300,
				"winLevel": 4
			},
			{
				"index": 22,
				"type": "setTotalWin",
				"amount": 1300
			},
			{
				"index": 23,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 24,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					5,
					18,
					11
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 25,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 26,
				"type": "winInfo",
				"totalWin": 400,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 400,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 4,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 27,
				"type": "setWin",
				"amount": 400,
				"winLevel": 4
			},
			{
				"index": 28,
				"type": "setTotalWin",
				"amount": 1700
			},
			{
				"index": 29,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 10
			},
			{
				"index": 30,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					51,
					28,
					15
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 1700
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 10
			},
			{
				"index": 33,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					16,
					56,
					27
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 34,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 35,
				"type": "setTotalWin",
				"amount": 1700
			},
			{
				"index": 36,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 10
			},
			{
				"index": 37,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					31,
					52,
					31
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 38,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 39,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 6,
							"winWithoutMult": 100,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 40,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 41,
				"type": "setTotalWin",
				"amount": 2300
			},
			{
				"index": 42,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 10
			},
			{
				"index": 43,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					42,
					6,
					32
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 44,
				"type": "setTotalWin",
				"amount": 2300
			},
			{
				"index": 45,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 10
			},
			{
				"index": 46,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					17,
					28,
					17
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 47,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 6,
							"winWithoutMult": 100,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 48,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 49,
				"type": "setTotalWin",
				"amount": 2900
			},
			{
				"index": 50,
				"type": "freeSpinEnd",
				"amount": 2900,
				"winLevel": 5
			},
			{
				"index": 51,
				"type": "finalWin",
				"amount": 2900
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 29.0
	},
	{
		"id": 11,
		"payoutMultiplier": 6500,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					34,
					53,
					51
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					29,
					8,
					21
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 6,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 7,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					54,
					47,
					21
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 8,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 9,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 10,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 11,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					42,
					16,
					58
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 12,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 13,
				"type": "winInfo",
				"totalWin": 1000,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 5,
							"winWithoutMult": 200,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 14,
				"type": "setWin",
				"amount": 1000,
				"winLevel": 5
			},
			{
				"index": 15,
				"type": "setTotalWin",
				"amount": 1000
			},
			{
				"index": 16,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 17,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					47,
					29,
					14
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 18,
				"type": "winInfo",
				"totalWin": 2500,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 19,
				"type": "setWin",
				"amount": 2500,
				"winLevel": 6
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 22,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					33,
					17,
					37
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 10
			},
			{
				"index": 26,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					17,
					31,
					58
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 27,
				"type": "updateGlobalMult",
				"globalMult": 9
			},
			{
				"index": 28,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 29,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 10
			},
			{
				"index": 30,
				"type": "reveal",
				"board": [
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					6,
					41,
					31
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 31,
				"type": "updateGlobalMult",
				"globalMult": 10
			},
			{
				"index": 32,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 33,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 10
			},
			{
				"index": 34,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					34,
					59,
					25
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 35,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 36,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 10
			},
			{
				"index": 37,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					51,
					52,
					18
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 38,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 39,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 10
			},
			{
				"index": 40,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					8,
					11,
					21
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 41,
				"type": "winInfo",
				"totalWin": 3000,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 10,
							"winWithoutMult": 100,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 10,
							"winWithoutMult": 100,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 10,
							"winWithoutMult": 100,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 42,
				"type": "setWin",
				"amount": 3000,
				"winLevel": 7
			},
			{
				"index": 43,
				"type": "setTotalWin",
				"amount": 6500
			},
			{
				"index": 44,
				"type": "freeSpinEnd",
				"amount": 6500,
				"winLevel": 6
			},
			{
				"index": 45,
				"type": "finalWin",
				"amount": 6500
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 65.0
	},
	{
		"id": 12,
		"payoutMultiplier": 9800,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					1,
					53,
					0
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 3
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					33,
					38,
					39
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 6,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 7,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 8,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					59,
					67,
					9
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 9,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 10,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 11,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 12,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					2,
					14,
					52
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 13,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 3,
							"winWithoutMult": 200,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 14,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 15,
				"type": "setTotalWin",
				"amount": 600
			},
			{
				"index": 16,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 17,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					15,
					1,
					50
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 18,
				"type": "setTotalWin",
				"amount": 600
			},
			{
				"index": 19,
				"type": "freeSpinRetrigger",
				"totalFs": 14,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 1
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 20,
				"type": "premiereUpgrade",
				"spinsLeft": 10,
				"globalMult": 3
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 14
			},
			{
				"index": 22,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					57,
					38,
					0
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 23,
				"type": "setTotalWin",
				"amount": 600
			},
			{
				"index": 24,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 14
			},
			{
				"index": 25,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					11,
					23,
					61
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 600
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 14
			},
			{
				"index": 28,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						}
					]
				],
				"paddingPositions": [
					53,
					10,
					32
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 29,
				"type": "winInfo",
				"totalWin": 300,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 30,
				"type": "setWin",
				"amount": 300,
				"winLevel": 4
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 900
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 14
			},
			{
				"index": 33,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					5,
					44,
					7
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 900
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 14
			},
			{
				"index": 36,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					13,
					57,
					33
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 37,
				"type": "stickyWilds",
				"newWilds": [
					{
						"reel": 2,
						"row": 3,
						"multiplier": 2
					}
				],
				"totalSticky": 1
			},
			{
				"index": 38,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 39,
				"type": "winInfo",
				"totalWin": 2800,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 400,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 4,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 400,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 4,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 400,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 4,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 40,
				"type": "setWin",
				"amount": 2800,
				"winLevel": 6
			},
			{
				"index": 41,
				"type": "setTotalWin",
				"amount": 3700
			},
			{
				"index": 42,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 14
			},
			{
				"index": 43,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					26,
					32,
					30
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 44,
				"type": "winInfo",
				"totalWin": 1600,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 1600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 8,
							"winWithoutMult": 200,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					}
				]
			},
			{
				"index": 45,
				"type": "setWin",
				"amount": 1600,
				"winLevel": 6
			},
			{
				"index": 46,
				"type": "setTotalWin",
				"amount": 5300
			},
			{
				"index": 47,
				"type": "updateFreeSpin",
				"amount": 10,
				"total": 14
			},
			{
				"index": 48,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					50,
					19,
					26
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 49,
				"type": "setTotalWin",
				"amount": 5300
			},
			{
				"index": 50,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 14
			},
			{
				"index": 51,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					27,
					49,
					39
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 52,
				"type": "stickyWilds",
				"newWilds": [
					{
						"reel": 2,
						"row": 1,
						"multiplier": 2
					}
				],
				"totalSticky": 2
			},
			{
				"index": 53,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 54,
				"type": "setTotalWin",
				"amount": 5300
			},
			{
				"index": 55,
				"type": "updateFreeSpin",
				"amount": 12,
				"total": 14
			},
			{
				"index": 56,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "S",
							"scatter": true
						}
					]
				],
				"paddingPositions": [
					7,
					19,
					45
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 57,
				"type": "winInfo",
				"totalWin": 2500,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 500,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 5,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 10,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 10,
							"winWithoutMult": 100,
							"globalMult": 5,
							"lineMultiplier": 2
						}
					}
				]
			},
			{
				"index": 58,
				"type": "setWin",
				"amount": 2500,
				"winLevel": 6
			},
			{
				"index": 59,
				"type": "setTotalWin",
				"amount": 7800
			},
			{
				"index": 60,
				"type": "updateFreeSpin",
				"amount": 13,
				"total": 14
			},
			{
				"index": 61,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					26,
					32,
					16
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 62,
				"type": "winInfo",
				"totalWin": 2000,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 2000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 10,
							"winWithoutMult": 200,
							"globalMult": 5,
							"lineMultiplier": 2
						}
					}
				]
			},
			{
				"index": 63,
				"type": "setWin",
				"amount": 2000,
				"winLevel": 6
			},
			{
				"index": 64,
				"type": "setTotalWin",
				"amount": 9800
			},
			{
				"index": 65,
				"type": "freeSpinEnd",
				"amount": 9800,
				"winLevel": 6
			},
			{
				"index": 66,
				"type": "finalWin",
				"amount": 9800
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 98.0
	},
	{
		"id": 13,
		"payoutMultiplier": 2600,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 2
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "C",
							"prize": 1
						}
					]
				],
				"paddingPositions": [
					34,
					32,
					1
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 3
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					49,
					9,
					45
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 6,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 7,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					62,
					11,
					1
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 10,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					34,
					24,
					11
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 11,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 12,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 13,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					35,
					14,
					25
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 16,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					15,
					0,
					40
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 17,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 18,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 19,
				"type": "freeSpinRetrigger",
				"totalFs": 14,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 20,
				"type": "premiereUpgrade",
				"spinsLeft": 9,
				"globalMult": 2
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 14
			},
			{
				"index": 22,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					27,
					36,
					43
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 23,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 24,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 14
			},
			{
				"index": 25,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					0,
					16,
					25
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 14
			},
			{
				"index": 28,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					63,
					16,
					18
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 29,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 30,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 14
			},
			{
				"index": 31,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					44,
					63,
					2
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 32,
				"type": "winInfo",
				"totalWin": 1000,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 33,
				"type": "setWin",
				"amount": 1000,
				"winLevel": 5
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 1000
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 14
			},
			{
				"index": 36,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					29,
					44,
					44
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 37,
				"type": "winInfo",
				"totalWin": 200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 38,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 39,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 40,
				"type": "updateFreeSpin",
				"amount": 10,
				"total": 14
			},
			{
				"index": 41,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					41,
					48,
					65
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 42,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 43,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 14
			},
			{
				"index": 44,
				"type": "reveal",
				"board": [
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					8,
					30,
					26
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 45,
				"type": "winInfo",
				"totalWin": 200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 46,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 47,
				"type": "setTotalWin",
				"amount": 1400
			},
			{
				"index": 48,
				"type": "updateFreeSpin",
				"amount": 12,
				"total": 14
			},
			{
				"index": 49,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					0,
					59,
					65
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 50,
				"type": "setTotalWin",
				"amount": 1400
			},
			{
				"index": 51,
				"type": "updateFreeSpin",
				"amount": 13,
				"total": 14
			},
			{
				"index": 52,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					17,
					56,
					1
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 53,
				"type": "stickyWilds",
				"newWilds": [
					{
						"reel": 0,
						"row": 3,
						"multiplier": 2
					}
				],
				"totalSticky": 1
			},
			{
				"index": 54,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 55,
				"type": "winInfo",
				"totalWin": 1200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 6,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 56,
				"type": "setWin",
				"amount": 1200,
				"winLevel": 5
			},
			{
				"index": 57,
				"type": "setTotalWin",
				"amount": 2600
			},
			{
				"index": 58,
				"type": "freeSpinEnd",
				"amount": 2600,
				"winLevel": 5
			},
			{
				"index": 59,
				"type": "finalWin",
				"amount": 2600
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 26.0
	},
	{
		"id": 14,
		"payoutMultiplier": 37800,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 2
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "C",
							"prize": 3
						}
					]
				],
				"paddingPositions": [
					1,
					32,
					1
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 3
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					37,
					57,
					33
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 5,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 6,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 7,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					45,
					7,
					26
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 8,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 9,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 10,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 11,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					24,
					65,
					66
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 12,
				"type": "winInfo",
				"totalWin": 400,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 400,
				"winLevel": 4
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 16,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					17,
					56,
					40
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 17,
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 18,
				"type": "freeSpinRetrigger",
				"totalFs": 14,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 19,
				"type": "premiereUpgrade",
				"spinsLeft": 10,
				"globalMult": 2
			},
			{
				"index": 20,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 14
			},
			{
				"index": 21,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					39,
					14,
					10
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 22,
				"type": "winInfo",
				"totalWin": 400,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 200,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 2,
							"winWithoutMult": 100,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 23,
				"type": "setWin",
				"amount": 400,
				"winLevel": 4
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 800
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 14
			},
			{
				"index": 26,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					46,
					49,
					39
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 27,
				"type": "stickyWilds",
				"newWilds": [
					{
						"reel": 2,
						"row": 1,
						"multiplier": 2
					}
				],
				"totalSticky": 1
			},
			{
				"index": 28,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 29,
				"type": "winInfo",
				"totalWin": 1200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 3,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 6,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 2
						}
					}
				]
			},
			{
				"index": 30,
				"type": "setWin",
				"amount": 1200,
				"winLevel": 5
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 2000
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 14
			},
			{
				"index": 33,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "H1"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						}
					]
				],
				"paddingPositions": [
					28,
					49,
					21
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 2000
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 14
			},
			{
				"index": 36,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					32,
					59,
					26
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 37,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 600,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 6,
							"winWithoutMult": 100,
							"globalMult": 3,
							"lineMultiplier": 2
						}
					}
				]
			},
			{
				"index": 38,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 39,
				"type": "setTotalWin",
				"amount": 2600
			},
			{
				"index": 40,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 14
			},
			{
				"index": 41,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					21,
					41,
					10
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 42,
				"type": "stickyWilds",
				"newWilds": [
					{
						"reel": 1,
						"row": 2,
						"multiplier": 2
					}
				],
				"totalSticky": 2
			},
			{
				"index": 43,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 44,
				"type": "winInfo",
				"totalWin": 8000,
				"wins": [
					{
						"symbol": "H3",
						"kind": 3,
						"win": 8000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 500,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 45,
				"type": "setWin",
				"amount": 8000,
				"winLevel": 8
			},
			{
				"index": 46,
				"type": "setTotalWin",
				"amount": 10600
			},
			{
				"index": 47,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 14
			},
			{
				"index": 48,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					36,
					59,
					10
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 49,
				"type": "winInfo",
				"totalWin": 4800,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 4800,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 300,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 50,
				"type": "setWin",
				"amount": 4800,
				"winLevel": 7
			},
			{
				"index": 51,
				"type": "setTotalWin",
				"amount": 15400
			},
			{
				"index": 52,
				"type": "updateFreeSpin",
				"amount": 10,
				"total": 14
			},
			{
				"index": 53,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					35,
					20,
					17
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 54,
				"type": "winInfo",
				"totalWin": 7200,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 2400,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 8,
							"winWithoutMult": 300,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 4800,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 300,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 55,
				"type": "setWin",
				"amount": 7200,
				"winLevel": 8
			},
			{
				"index": 56,
				"type": "setTotalWin",
				"amount": 22600
			},
			{
				"index": 57,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 14
			},
			{
				"index": 58,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					10,
					8,
					30
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 59,
				"type": "winInfo",
				"totalWin": 9600,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 8000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 500,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 60,
				"type": "setWin",
				"amount": 9600,
				"winLevel": 8
			},
			{
				"index": 61,
				"type": "setTotalWin",
				"amount": 32200
			},
			{
				"index": 62,
				"type": "updateFreeSpin",
				"amount": 12,
				"total": 14
			},
			{
				"index": 63,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					57,
					8,
					14
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 64,
				"type": "winInfo",
				"totalWin": 2400,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 65,
				"type": "setWin",
				"amount": 2400,
				"winLevel": 6
			},
			{
				"index": 66,
				"type": "setTotalWin",
				"amount": 34600
			},
			{
				"index": 67,
				"type": "updateFreeSpin",
				"amount": 13,
				"total": 14
			},
			{
				"index": 68,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 2
						},
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					58,
					55,
					62
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 69,
				"type": "winInfo",
				"totalWin": 3200,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 8,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 2
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 16,
							"winWithoutMult": 100,
							"globalMult": 4,
							"lineMultiplier": 4
						}
					}
				]
			},
			{
				"index": 70,
				"type": "setWin",
				"amount": 3200,
				"winLevel": 7
			},
			{
				"index": 71,
				"type": "setTotalWin",
				"amount": 37800
			},
			{
				"index": 72,
				"type": "freeSpinEnd",
				"amount": 37800,
				"winLevel": 7
			},
			{
				"index": 73,
				"type": "finalWin",
				"amount": 37800
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 378.0
	},
	{
		"id": 15,
		"payoutMultiplier": 500000,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 2
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					15,
					0,
					50
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 3
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					2,
					31,
					18
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 3500,
				"wins": [
					{
						"symbol": "H3",
						"kind": 3,
						"win": 2500,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 5,
							"winWithoutMult": 500,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 1000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 5,
							"winWithoutMult": 200,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 3500,
				"winLevel": 7
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 3500
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 10,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					30,
					1,
					19
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 11,
				"type": "updateGlobalMult",
				"globalMult": 13
			},
			{
				"index": 12,
				"type": "winInfo",
				"totalWin": 221000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 13000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 13,
							"winWithoutMult": 1000,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 65000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 13,
							"winWithoutMult": 5000,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 65000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 13,
							"winWithoutMult": 5000,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H2",
						"kind": 3,
						"win": 13000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 13,
							"winWithoutMult": 1000,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 65000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 13,
							"winWithoutMult": 5000,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 221000,
				"winLevel": 9
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 224500
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 16,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					19,
					14,
					3
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 17,
				"type": "updateGlobalMult",
				"globalMult": 18
			},
			{
				"index": 18,
				"type": "winInfo",
				"totalWin": 126000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 18000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 18,
							"winWithoutMult": 1000,
							"globalMult": 18,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 9000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 18,
							"winWithoutMult": 500,
							"globalMult": 18,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 90000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 18,
							"winWithoutMult": 5000,
							"globalMult": 18,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 9000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 18,
							"winWithoutMult": 500,
							"globalMult": 18,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 19,
				"type": "setWin",
				"amount": 126000,
				"winLevel": 9
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 350500
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 22,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					7,
					64,
					2
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 19
			},
			{
				"index": 24,
				"type": "winInfo",
				"totalWin": 3800,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 3800,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 19,
							"winWithoutMult": 200,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 25,
				"type": "setWin",
				"amount": 3800,
				"winLevel": 7
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 354300
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 28,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					27,
					44,
					9
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 29,
				"type": "updateGlobalMult",
				"globalMult": 25
			},
			{
				"index": 30,
				"type": "winInfo",
				"totalWin": 212500,
				"wins": [
					{
						"symbol": "H1",
						"kind": 3,
						"win": 50000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 25,
							"winWithoutMult": 2000,
							"globalMult": 25,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 50000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 25,
							"winWithoutMult": 2000,
							"globalMult": 25,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 12500,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 25,
							"winWithoutMult": 500,
							"globalMult": 25,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 50000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 25,
							"winWithoutMult": 2000,
							"globalMult": 25,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 50000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 25,
							"winWithoutMult": 2000,
							"globalMult": 25,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 31,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 32,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 33,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 34,
				"type": "finalWin",
				"amount": 500000
			}
		],
		"criteria": "wincap",
		"baseGameWins": 0.0,
		"freeGameWins": 5000.0
	},
	{
		"id": 16,
		"payoutMultiplier": 500000,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					1,
					17,
					51
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 1
					},
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					20,
					29,
					39
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 8400,
				"wins": [
					{
						"symbol": "H3",
						"kind": 3,
						"win": 3000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 6,
							"winWithoutMult": 500,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 1200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 6,
							"winWithoutMult": 200,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 3000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 6,
							"winWithoutMult": 500,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 1200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 6,
							"winWithoutMult": 200,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 8400,
				"winLevel": 8
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 8400
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 10,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					4,
					21,
					3
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 11,
				"type": "updateGlobalMult",
				"globalMult": 12
			},
			{
				"index": 12,
				"type": "winInfo",
				"totalWin": 74400,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 60000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 12,
							"winWithoutMult": 5000,
							"globalMult": 12,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 12,
							"winWithoutMult": 100,
							"globalMult": 12,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H2",
						"kind": 3,
						"win": 12000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 12,
							"winWithoutMult": 1000,
							"globalMult": 12,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1200,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 12,
							"winWithoutMult": 100,
							"globalMult": 12,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 74400,
				"winLevel": 9
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 82800
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 16,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					38,
					31,
					29
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 17,
				"type": "updateGlobalMult",
				"globalMult": 17
			},
			{
				"index": 18,
				"type": "winInfo",
				"totalWin": 204000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 85000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 17,
							"winWithoutMult": 5000,
							"globalMult": 17,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 85000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 17,
							"winWithoutMult": 5000,
							"globalMult": 17,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 34000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 17,
							"winWithoutMult": 2000,
							"globalMult": 17,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 19,
				"type": "setWin",
				"amount": 204000,
				"winLevel": 9
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 286800
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 22,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					9,
					22,
					9
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 23
			},
			{
				"index": 24,
				"type": "winInfo",
				"totalWin": 108100,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 6900,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 23,
							"winWithoutMult": 300,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 46000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 23,
							"winWithoutMult": 2000,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 6900,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 23,
							"winWithoutMult": 300,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 46000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 23,
							"winWithoutMult": 2000,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 25,
				"type": "setWin",
				"amount": 108100,
				"winLevel": 9
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 394900
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 28,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					23,
					20,
					33
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 29,
				"type": "winInfo",
				"totalWin": 11500,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2300,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 23,
							"winWithoutMult": 100,
							"globalMult": 23,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 30,
				"type": "setWin",
				"amount": 11500,
				"winLevel": 9
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 406400
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 10
			},
			{
				"index": 33,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					17,
					21,
					14
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 34,
				"type": "updateGlobalMult",
				"globalMult": 29
			},
			{
				"index": 35,
				"type": "winInfo",
				"totalWin": 295800,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2900,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 29,
							"winWithoutMult": 100,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 145000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 29,
							"winWithoutMult": 5000,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2900,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 29,
							"winWithoutMult": 100,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 145000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 29,
							"winWithoutMult": 5000,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 36,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 37,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 38,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 39,
				"type": "finalWin",
				"amount": 500000
			}
		],
		"criteria": "wincap",
		"baseGameWins": 0.0,
		"freeGameWins": 5000.0
	},
	{
		"id": 17,
		"payoutMultiplier": 500000,
		"events": [
			{
				"index": 0,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					32,
					15,
					52
				],
				"gameType": "basegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 1,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 2,
				"type": "freeSpinTrigger",
				"totalFs": 10,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 3
					},
					{
						"reel": 2,
						"row": 1
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 10
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					20,
					0,
					26
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 2800,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 800,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 4,
							"winWithoutMult": 200,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 2000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 4,
							"winWithoutMult": 500,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 2800,
				"winLevel": 6
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 2800
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 10
			},
			{
				"index": 10,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H2"
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					1,
					30,
					21
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 11,
				"type": "updateGlobalMult",
				"globalMult": 10
			},
			{
				"index": 12,
				"type": "winInfo",
				"totalWin": 77000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 50000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 10,
							"winWithoutMult": 5000,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 2000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 10,
							"winWithoutMult": 200,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 20000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 10,
							"winWithoutMult": 2000,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 5000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 10,
							"winWithoutMult": 500,
							"globalMult": 10,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 77000,
				"winLevel": 9
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 79800
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 10
			},
			{
				"index": 16,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					34,
					40,
					0
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 17,
				"type": "updateGlobalMult",
				"globalMult": 13
			},
			{
				"index": 18,
				"type": "setTotalWin",
				"amount": 79800
			},
			{
				"index": 19,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 10
			},
			{
				"index": 20,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "L2"
						},
						{
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L2"
						},
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					8,
					37,
					35
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 21,
				"type": "updateGlobalMult",
				"globalMult": 15
			},
			{
				"index": 22,
				"type": "winInfo",
				"totalWin": 33000,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 3000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 15,
							"winWithoutMult": 200,
							"globalMult": 15,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 30000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 15,
							"winWithoutMult": 2000,
							"globalMult": 15,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 23,
				"type": "setWin",
				"amount": 33000,
				"winLevel": 9
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 112800
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 10
			},
			{
				"index": 26,
				"type": "reveal",
				"board": [
					[
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						},
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					25,
					33,
					23
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 27,
				"type": "updateGlobalMult",
				"globalMult": 20
			},
			{
				"index": 28,
				"type": "winInfo",
				"totalWin": 240000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 100000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 20,
							"winWithoutMult": 5000,
							"globalMult": 20,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 100000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 20,
							"winWithoutMult": 5000,
							"globalMult": 20,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 40000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 20,
							"winWithoutMult": 2000,
							"globalMult": 20,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 29,
				"type": "setWin",
				"amount": 240000,
				"winLevel": 9
			},
			{
				"index": 30,
				"type": "setTotalWin",
				"amount": 352800
			},
			{
				"index": 31,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 10
			},
			{
				"index": 32,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H3"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H3"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					21,
					23,
					15
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 33,
				"type": "updateGlobalMult",
				"globalMult": 24
			},
			{
				"index": 34,
				"type": "winInfo",
				"totalWin": 19200,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 4800,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 24,
							"winWithoutMult": 200,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 12000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 24,
							"winWithoutMult": 500,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 2400,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 24,
							"winWithoutMult": 100,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 35,
				"type": "setWin",
				"amount": 19200,
				"winLevel": 9
			},
			{
				"index": 36,
				"type": "setTotalWin",
				"amount": 372000
			},
			{
				"index": 37,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 10
			},
			{
				"index": 38,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "L2"
						}
					],
					[
						{
							"name": "H2"
						},
						{
							"name": "L1"
						},
						{
							"name": "H3"
						},
						{
							"name": "L2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					29,
					34,
					44
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 39,
				"type": "updateGlobalMult",
				"globalMult": 28
			},
			{
				"index": 40,
				"type": "winInfo",
				"totalWin": 28000,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 8400,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 28,
							"winWithoutMult": 300,
							"globalMult": 28,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 5600,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 28,
							"winWithoutMult": 200,
							"globalMult": 28,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 5600,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 28,
							"winWithoutMult": 200,
							"globalMult": 28,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 8400,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 28,
							"winWithoutMult": 300,
							"globalMult": 28,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 41,
				"type": "setWin",
				"amount": 28000,
				"winLevel": 9
			},
			{
				"index": 42,
				"type": "setTotalWin",
				"amount": 400000
			},
			{
				"index": 43,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 10
			},
			{
				"index": 44,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L2"
						},
						{
							"name": "H3"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "L3"
						},
						{
							"name": "L2"
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "L3"
						},
						{
							"name": "H1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					0,
					4,
					37
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 45,
				"type": "updateGlobalMult",
				"globalMult": 31
			},
			{
				"index": 46,
				"type": "winInfo",
				"totalWin": 6200,
				"wins": [
					{
						"symbol": "L2",
						"kind": 3,
						"win": 6200,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 31,
							"winWithoutMult": 200,
							"globalMult": 31,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 47,
				"type": "setWin",
				"amount": 6200,
				"winLevel": 8
			},
			{
				"index": 48,
				"type": "setTotalWin",
				"amount": 406200
			},
			{
				"index": 49,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 10
			},
			{
				"index": 50,
				"type": "reveal",
				"board": [
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H2"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					],
					[
						{
							"name": "H3"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "H1"
						}
					],
					[
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					28,
					22,
					8
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 51,
				"type": "updateGlobalMult",
				"globalMult": 39
			},
			{
				"index": 52,
				"type": "winInfo",
				"totalWin": 500000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 195000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 1
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 1,
							"multiplier": 39,
							"winWithoutMult": 5000,
							"globalMult": 39,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 195000,
						"positions": [
							{
								"reel": 0,
								"row": 2
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 2
							}
						],
						"meta": {
							"lineIndex": 2,
							"multiplier": 39,
							"winWithoutMult": 5000,
							"globalMult": 39,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H2",
						"kind": 3,
						"win": 39000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
							"multiplier": 39,
							"winWithoutMult": 1000,
							"globalMult": 39,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 195000,
						"positions": [
							{
								"reel": 0,
								"row": 1
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 4,
							"multiplier": 39,
							"winWithoutMult": 5000,
							"globalMult": 39,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H2",
						"kind": 3,
						"win": 39000,
						"positions": [
							{
								"reel": 0,
								"row": 3
							},
							{
								"reel": 1,
								"row": 2
							},
							{
								"reel": 2,
								"row": 1
							}
						],
						"meta": {
							"lineIndex": 5,
							"multiplier": 39,
							"winWithoutMult": 1000,
							"globalMult": 39,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 53,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 54,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 55,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 56,
				"type": "finalWin",
				"amount": 500000
			}
		],
		"criteria": "wincap",
		"baseGameWins": 0.0,
		"freeGameWins": 5000.0
	}
];
