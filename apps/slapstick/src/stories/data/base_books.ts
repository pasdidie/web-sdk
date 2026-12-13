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
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 10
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
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					18,
					17,
					68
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
							"name": "L1"
						},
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
					]
				],
				"paddingPositions": [
					29,
					45,
					15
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
							"name": "L3"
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
							"name": "L2"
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
							"name": "L1"
						},
						{
							"name": "L1"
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
					51,
					57,
					11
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
							"name": "L1"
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
							"name": "L1"
						}
					],
					[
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
					24,
					55,
					42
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
						"symbol": "L1",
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
		"criteria": "basegame",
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
					37,
					14,
					39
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
						"symbol": "L1",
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
		"criteria": "basegame",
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
							"name": "L2"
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
						}
					]
				],
				"paddingPositions": [
					10,
					70,
					70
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
						"win": 100,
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
							"winWithoutMult": 100,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
						"kind": 3,
						"win": 100,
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
							"multiplier": 1,
							"winWithoutMult": 100,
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
		"criteria": "basegame",
		"baseGameWins": 2.0,
		"freeGameWins": 0.0
	},
	{
		"id": 6,
		"payoutMultiplier": 500,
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
					36,
					48,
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
						"row": 1
					}
				]
			},
			{
				"index": 2,
				"type": "winInfo",
				"totalWin": 500,
				"wins": [
					{
						"symbol": "H3",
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
							"multiplier": 1,
							"winWithoutMult": 500,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 3,
				"type": "setWin",
				"amount": 500,
				"winLevel": 5
			},
			{
				"index": 4,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 5,
				"type": "finalWin",
				"amount": 500
			}
		],
		"criteria": "basegame",
		"baseGameWins": 5.0,
		"freeGameWins": 0.0
	},
	{
		"id": 7,
		"payoutMultiplier": 500,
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
							"prize": 2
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
					10,
					52,
					47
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
				"totalWin": 500,
				"wins": [
					{
						"symbol": "H3",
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
							"multiplier": 1,
							"winWithoutMult": 500,
							"globalMult": 1,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 2,
				"type": "setWin",
				"amount": 500,
				"winLevel": 5
			},
			{
				"index": 3,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 4,
				"type": "finalWin",
				"amount": 500
			}
		],
		"criteria": "basegame",
		"baseGameWins": 5.0,
		"freeGameWins": 0.0
	},
	{
		"id": 8,
		"payoutMultiplier": 1000,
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
							"name": "L3"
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
							"name": "L1"
						},
						{
							"name": "C",
							"prize": 1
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
					10,
					58,
					65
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
					},
					{
						"reel": 1,
						"row": 3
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
								"row": 3
							},
							{
								"reel": 2,
								"row": 3
							}
						],
						"meta": {
							"lineIndex": 3,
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
		"id": 9,
		"payoutMultiplier": 1200,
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
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 3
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
							"name": "S",
							"scatter": true
						},
						{
							"name": "L2"
						},
						{
							"name": "C",
							"prize": 3
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					54,
					34,
					2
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
				"totalFs": 8,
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
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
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
							"name": "L1"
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
					],
					[
						{
							"name": "L1"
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
					],
					[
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
							"name": "L2"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					37,
					21,
					5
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
				"total": 8
			},
			{
				"index": 7,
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
							"name": "L1"
						},
						{
							"name": "L1"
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
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					64,
					20,
					63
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
				"total": 8
			},
			{
				"index": 10,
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
							"name": "H2"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					3,
					57,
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
				"total": 8
			},
			{
				"index": 13,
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
							"name": "H1"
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
							"name": "H1"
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
					57,
					18,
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
				"index": 14,
				"type": "updateGlobalMult",
				"globalMult": 2
			},
			{
				"index": 15,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 16,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
			},
			{
				"index": 17,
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
							"name": "H3"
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
					40,
					67,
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
				"index": 18,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 19,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
			},
			{
				"index": 20,
				"type": "reveal",
				"board": [
					[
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
					]
				],
				"paddingPositions": [
					23,
					65,
					60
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
				"globalMult": 3
			},
			{
				"index": 22,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 23,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
			},
			{
				"index": 24,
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
							"name": "L1"
						},
						{
							"name": "L1"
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
					16,
					59,
					28
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 25,
				"type": "winInfo",
				"totalWin": 900,
				"wins": [
					{
						"symbol": "L2",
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
						"symbol": "L2",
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
						"symbol": "L2",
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
				"index": 26,
				"type": "setWin",
				"amount": 900,
				"winLevel": 5
			},
			{
				"index": 27,
				"type": "setTotalWin",
				"amount": 900
			},
			{
				"index": 28,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 8
			},
			{
				"index": 29,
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
							"name": "H2"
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
							"name": "L3"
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
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					31,
					47,
					59
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 30,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 31,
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
							"multiplier": 6,
							"winWithoutMult": 50,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 32,
				"type": "setWin",
				"amount": 300,
				"winLevel": 4
			},
			{
				"index": 33,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 34,
				"type": "freeSpinEnd",
				"amount": 1200,
				"winLevel": 4
			},
			{
				"index": 35,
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
		"payoutMultiplier": 3600,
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
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					53,
					0,
					39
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
				"totalFs": 8,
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
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
			},
			{
				"index": 4,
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
							"name": "H1"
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
							"name": "L3"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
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
					47,
					7,
					24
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
				"total": 8
			},
			{
				"index": 7,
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
							"name": "L3"
						},
						{
							"name": "H3"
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
							"name": "H1"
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
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					53,
					67,
					35
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 8,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 9,
				"type": "winInfo",
				"totalWin": 3000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 3000,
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
							"winWithoutMult": 1000,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 10,
				"type": "setWin",
				"amount": 3000,
				"winLevel": 7
			},
			{
				"index": 11,
				"type": "setTotalWin",
				"amount": 3000
			},
			{
				"index": 12,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
			},
			{
				"index": 13,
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
							"name": "H1"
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
							"name": "L1"
						},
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
						}
					]
				],
				"paddingPositions": [
					61,
					39,
					47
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
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 15,
				"type": "setTotalWin",
				"amount": 3000
			},
			{
				"index": 16,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
			},
			{
				"index": 17,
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
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					26,
					27,
					46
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
				"type": "setTotalWin",
				"amount": 3000
			},
			{
				"index": 19,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
			},
			{
				"index": 20,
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
							"name": "S",
							"scatter": true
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
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					5,
					25,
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
				"index": 21,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 22,
				"type": "winInfo",
				"totalWin": 250,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 250,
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
							"winWithoutMult": 50,
							"globalMult": 5,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 23,
				"type": "setWin",
				"amount": 250,
				"winLevel": 4
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 3250
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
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
					55,
					54,
					56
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
				"globalMult": 7
			},
			{
				"index": 28,
				"type": "winInfo",
				"totalWin": 350,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 350,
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
							"multiplier": 7,
							"winWithoutMult": 50,
							"globalMult": 7,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 29,
				"type": "setWin",
				"amount": 350,
				"winLevel": 4
			},
			{
				"index": 30,
				"type": "setTotalWin",
				"amount": 3600
			},
			{
				"index": 31,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
			},
			{
				"index": 32,
				"type": "reveal",
				"board": [
					[
						{
							"name": "H2"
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
							"name": "H1"
						},
						{
							"name": "H1"
						}
					],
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
					44,
					38,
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
				"index": 33,
				"type": "updateGlobalMult",
				"globalMult": 8
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 3600
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 8
			},
			{
				"index": 36,
				"type": "reveal",
				"board": [
					[
						{
							"name": "S",
							"scatter": true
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
							"name": "L2"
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
							"name": "L1"
						},
						{
							"name": "H1"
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
						},
						{
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					54,
					39,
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
				"index": 37,
				"type": "updateGlobalMult",
				"globalMult": 10
			},
			{
				"index": 38,
				"type": "setTotalWin",
				"amount": 3600
			},
			{
				"index": 39,
				"type": "freeSpinEnd",
				"amount": 3600,
				"winLevel": 5
			},
			{
				"index": 40,
				"type": "finalWin",
				"amount": 3600
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 36.0
	},
	{
		"id": 11,
		"payoutMultiplier": 1550,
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
					32,
					17,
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
				"totalFs": 8,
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
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
			},
			{
				"index": 4,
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
							"name": "W",
							"wild": true,
							"multiplier": 1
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
							"name": "H1"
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
					9,
					19,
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
				"total": 8
			},
			{
				"index": 8,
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
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					13,
					17,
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
				"index": 9,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 10,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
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
					39,
					27,
					64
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
				"total": 8
			},
			{
				"index": 14,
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
							"name": "H3"
						},
						{
							"name": "H3"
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
					11,
					24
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
				"type": "winInfo",
				"totalWin": 800,
				"wins": [
					{
						"symbol": "L1",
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
							"multiplier": 2,
							"winWithoutMult": 200,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 400,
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
							"winWithoutMult": 200,
							"globalMult": 2,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 16,
				"type": "setWin",
				"amount": 800,
				"winLevel": 5
			},
			{
				"index": 17,
				"type": "setTotalWin",
				"amount": 800
			},
			{
				"index": 18,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
			},
			{
				"index": 19,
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
							"name": "H1"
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
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					17,
					29,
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
				"index": 20,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 21,
				"type": "winInfo",
				"totalWin": 150,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 150,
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
							"winWithoutMult": 50,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 22,
				"type": "setWin",
				"amount": 150,
				"winLevel": 3
			},
			{
				"index": 23,
				"type": "setTotalWin",
				"amount": 950
			},
			{
				"index": 24,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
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
							"name": "H1"
						}
					],
					[
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "H2"
						},
						{
							"name": "H1"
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
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					20,
					2,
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
				"index": 26,
				"type": "setTotalWin",
				"amount": 950
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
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
					],
					[
						{
							"name": "L1"
						},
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
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					25,
					28,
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
				"index": 29,
				"type": "winInfo",
				"totalWin": 600,
				"wins": [
					{
						"symbol": "L1",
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
							"multiplier": 3,
							"winWithoutMult": 200,
							"globalMult": 3,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 30,
				"type": "setWin",
				"amount": 600,
				"winLevel": 5
			},
			{
				"index": 31,
				"type": "setTotalWin",
				"amount": 1550
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 8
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
							"name": "H1"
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
					56,
					31,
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
				"index": 34,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 35,
				"type": "setTotalWin",
				"amount": 1550
			},
			{
				"index": 36,
				"type": "freeSpinEnd",
				"amount": 1550,
				"winLevel": 4
			},
			{
				"index": 37,
				"type": "finalWin",
				"amount": 1550
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 15.5
	},
	{
		"id": 12,
		"payoutMultiplier": 1200,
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
							"prize": 5
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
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
							"prize": 1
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
					53,
					32,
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
				"totalFs": 8,
				"positions": [
					{
						"reel": 0,
						"row": 2
					},
					{
						"reel": 1,
						"row": 3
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
				"total": 8
			},
			{
				"index": 4,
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
							"name": "H1"
						},
						{
							"name": "H1"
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
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					10,
					38,
					12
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
				"total": 8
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
					22,
					61,
					28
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
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 10,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
			},
			{
				"index": 11,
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
							"name": "H1"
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
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					43,
					35,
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
				"index": 12,
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 13,
				"type": "winInfo",
				"totalWin": 400,
				"wins": [
					{
						"symbol": "L2",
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
				"index": 14,
				"type": "setWin",
				"amount": 400,
				"winLevel": 4
			},
			{
				"index": 15,
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 16,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
			},
			{
				"index": 17,
				"type": "reveal",
				"board": [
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
							"name": "H2"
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
							"name": "L1"
						},
						{
							"name": "L1"
						},
						{
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					38,
					54,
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
				"index": 18,
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 19,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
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
							"name": "H2"
						},
						{
							"name": "H3"
						},
						{
							"name": "H3"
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
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					27,
					16,
					63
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
				"type": "setTotalWin",
				"amount": 400
			},
			{
				"index": 22,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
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
							"name": "L1"
						},
						{
							"name": "H1"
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
							"name": "H3"
						}
					],
					[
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
							"name": "L2"
						},
						{
							"name": "L1"
						}
					]
				],
				"paddingPositions": [
					5,
					40,
					5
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
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 25,
				"type": "winInfo",
				"totalWin": 500,
				"wins": [
					{
						"symbol": "L2",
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
					}
				]
			},
			{
				"index": 26,
				"type": "setWin",
				"amount": 500,
				"winLevel": 5
			},
			{
				"index": 27,
				"type": "setTotalWin",
				"amount": 900
			},
			{
				"index": 28,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
			},
			{
				"index": 29,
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
							"name": "L2"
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
					11,
					24,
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
				"index": 30,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 31,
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
							"winWithoutMult": 50,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 32,
				"type": "setWin",
				"amount": 300,
				"winLevel": 4
			},
			{
				"index": 33,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 34,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 8
			},
			{
				"index": 35,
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
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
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
							"name": "H1"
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
					52,
					50,
					0
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 36,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 37,
				"type": "freeSpinRetrigger",
				"totalFs": 12,
				"positions": [
					{
						"reel": 0,
						"row": 2
					},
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
				"index": 38,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 12
			},
			{
				"index": 39,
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
							"name": "L3"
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
							"name": "L1"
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
					2,
					48,
					28
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 40,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 41,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 12
			},
			{
				"index": 42,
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
							"name": "S",
							"scatter": true
						}
					]
				],
				"paddingPositions": [
					6,
					33,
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
				"index": 43,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 44,
				"type": "updateFreeSpin",
				"amount": 10,
				"total": 12
			},
			{
				"index": 45,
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
							"name": "H3"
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
					16,
					22,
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
				"index": 46,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 47,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 12
			},
			{
				"index": 48,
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
					47,
					35,
					42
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
				"type": "updateGlobalMult",
				"globalMult": 7
			},
			{
				"index": 50,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 51,
				"type": "freeSpinEnd",
				"amount": 1200,
				"winLevel": 4
			},
			{
				"index": 52,
				"type": "finalWin",
				"amount": 1200
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 12.0
	},
	{
		"id": 13,
		"payoutMultiplier": 3600,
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
					32,
					52,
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
				"type": "pieGag",
				"positions": [
					{
						"reel": 2,
						"row": 2
					}
				]
			},
			{
				"index": 2,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 3,
				"type": "freeSpinTrigger",
				"totalFs": 8,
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
				]
			},
			{
				"index": 4,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
			},
			{
				"index": 5,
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
							"name": "L1"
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
							"name": "H1"
						},
						{
							"name": "H1"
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
					53,
					37,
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
				"index": 6,
				"type": "updateGlobalMult",
				"globalMult": 3
			},
			{
				"index": 7,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 8,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 8
			},
			{
				"index": 9,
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
							"name": "H3"
						},
						{
							"name": "H3"
						}
					],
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
							"name": "L2"
						}
					]
				],
				"paddingPositions": [
					25,
					62,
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
				"index": 10,
				"type": "setTotalWin",
				"amount": 0
			},
			{
				"index": 11,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
			},
			{
				"index": 12,
				"type": "reveal",
				"board": [
					[
						{
							"name": "S",
							"scatter": true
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
							"name": "W",
							"wild": true,
							"multiplier": 1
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
					54,
					25,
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
				"index": 13,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 14,
				"type": "winInfo",
				"totalWin": 1200,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 1200,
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
							"winWithoutMult": 200,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 15,
				"type": "setWin",
				"amount": 1200,
				"winLevel": 5
			},
			{
				"index": 16,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 17,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
			},
			{
				"index": 18,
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
							"name": "H2"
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
							"name": "L2"
						},
						{
							"name": "H1"
						},
						{
							"name": "H1"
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
					1,
					48,
					66
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 19,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 20,
				"type": "freeSpinRetrigger",
				"totalFs": 12,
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
				]
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 12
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
							"name": "H2"
						},
						{
							"name": "H2"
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
						}
					]
				],
				"paddingPositions": [
					42,
					59,
					59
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
				"globalMult": 8
			},
			{
				"index": 24,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 12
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
							"name": "L3"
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
					32,
					57,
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
				"index": 27,
				"type": "updateGlobalMult",
				"globalMult": 9
			},
			{
				"index": 28,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 29,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 12
			},
			{
				"index": 30,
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
							"name": "S",
							"scatter": true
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
					7,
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
				"index": 31,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 32,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 12
			},
			{
				"index": 33,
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
							"name": "S",
							"scatter": true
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
							"name": "H2"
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
							"name": "H1"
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
						},
						{
							"name": "L3"
						}
					]
				],
				"paddingPositions": [
					20,
					14,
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
				"index": 34,
				"type": "updateGlobalMult",
				"globalMult": 10
			},
			{
				"index": 35,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 36,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 12
			},
			{
				"index": 37,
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
							"name": "S",
							"scatter": true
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
					49,
					53,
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
				"index": 38,
				"type": "updateGlobalMult",
				"globalMult": 11
			},
			{
				"index": 39,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 40,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 12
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
							"name": "H3"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					6,
					26,
					49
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
				"amount": 10,
				"total": 12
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
							"name": "H2"
						},
						{
							"name": "H1"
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
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					23,
					3,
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
				"index": 45,
				"type": "setTotalWin",
				"amount": 1200
			},
			{
				"index": 46,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 12
			},
			{
				"index": 47,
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
							"name": "H1"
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
							"name": "H1"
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
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					61,
					4,
					63
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 48,
				"type": "updateGlobalMult",
				"globalMult": 12
			},
			{
				"index": 49,
				"type": "winInfo",
				"totalWin": 2400,
				"wins": [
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
							"multiplier": 12,
							"winWithoutMult": 100,
							"globalMult": 12,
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
							"multiplier": 12,
							"winWithoutMult": 100,
							"globalMult": 12,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 50,
				"type": "setWin",
				"amount": 2400,
				"winLevel": 6
			},
			{
				"index": 51,
				"type": "setTotalWin",
				"amount": 3600
			},
			{
				"index": 52,
				"type": "freeSpinEnd",
				"amount": 3600,
				"winLevel": 5
			},
			{
				"index": 53,
				"type": "finalWin",
				"amount": 3600
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 36.0
	},
	{
		"id": 14,
		"payoutMultiplier": 500,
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
					32,
					54,
					38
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
				"totalFs": 8,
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
						"row": 3
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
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
							"name": "L1"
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
							"name": "L1"
						},
						{
							"name": "L1"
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
					48,
					4,
					28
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
				"total": 8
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
							"name": "L3"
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
							"name": "S",
							"scatter": true
						}
					]
				],
				"paddingPositions": [
					63,
					9,
					47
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
				"globalMult": 3
			},
			{
				"index": 9,
				"type": "winInfo",
				"totalWin": 300,
				"wins": [
					{
						"symbol": "L2",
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
				"index": 10,
				"type": "setWin",
				"amount": 300,
				"winLevel": 4
			},
			{
				"index": 11,
				"type": "setTotalWin",
				"amount": 300
			},
			{
				"index": 12,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
			},
			{
				"index": 13,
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
					32,
					64,
					40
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
				"type": "updateGlobalMult",
				"globalMult": 4
			},
			{
				"index": 15,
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
							"multiplier": 4,
							"winWithoutMult": 50,
							"globalMult": 4,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 16,
				"type": "setWin",
				"amount": 200,
				"winLevel": 4
			},
			{
				"index": 17,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 18,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
			},
			{
				"index": 19,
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
							"name": "H1"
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
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					21,
					22,
					48
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					1
				]
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 21,
				"type": "freeSpinRetrigger",
				"totalFs": 12,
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
						"row": 3
					}
				]
			},
			{
				"index": 22,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 12
			},
			{
				"index": 23,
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
							"name": "S",
							"scatter": true
						},
						{
							"name": "L1"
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
					]
				],
				"paddingPositions": [
					52,
					65,
					40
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
				"amount": 500
			},
			{
				"index": 25,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 12
			},
			{
				"index": 26,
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
							"name": "H2"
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
							"name": "S",
							"scatter": true
						},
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
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					41,
					17,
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
				"index": 27,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 28,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 12
			},
			{
				"index": 29,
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
							"name": "L1"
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
					],
					[
						{
							"name": "L1"
						},
						{
							"name": "L1"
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
					64,
					21,
					28
				],
				"gameType": "freegame",
				"anticipation": [
					0,
					0,
					0
				]
			},
			{
				"index": 30,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 31,
				"type": "updateFreeSpin",
				"amount": 7,
				"total": 12
			},
			{
				"index": 32,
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
							"name": "H1"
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
							"name": "H3"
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
					57,
					37,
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
				"index": 33,
				"type": "updateGlobalMult",
				"globalMult": 5
			},
			{
				"index": 34,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 35,
				"type": "updateFreeSpin",
				"amount": 8,
				"total": 12
			},
			{
				"index": 36,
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
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					2,
					52,
					48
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
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 38,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 39,
				"type": "updateFreeSpin",
				"amount": 9,
				"total": 12
			},
			{
				"index": 40,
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
							"name": "S",
							"scatter": true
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
							"name": "H3"
						},
						{
							"name": "H2"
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
							"name": "H3"
						},
						{
							"name": "H2"
						},
						{
							"name": "H2"
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					20,
					66,
					53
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
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 42,
				"type": "updateFreeSpin",
				"amount": 10,
				"total": 12
			},
			{
				"index": 43,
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
							"name": "H1"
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
							"name": "H3"
						},
						{
							"name": "H2"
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
					]
				],
				"paddingPositions": [
					58,
					53,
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
				"index": 44,
				"type": "updateGlobalMult",
				"globalMult": 7
			},
			{
				"index": 45,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 46,
				"type": "updateFreeSpin",
				"amount": 11,
				"total": 12
			},
			{
				"index": 47,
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
							"name": "H1"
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
					],
					[
						{
							"name": "L2"
						},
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
						}
					]
				],
				"paddingPositions": [
					60,
					58,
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
				"index": 48,
				"type": "setTotalWin",
				"amount": 500
			},
			{
				"index": 49,
				"type": "freeSpinEnd",
				"amount": 500,
				"winLevel": 3
			},
			{
				"index": 50,
				"type": "finalWin",
				"amount": 500
			}
		],
		"criteria": "freegame",
		"baseGameWins": 0.0,
		"freeGameWins": 5.0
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
							"name": "H3"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 5
						},
						{
							"name": "L2"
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
							"name": "L2"
						},
						{
							"name": "S",
							"scatter": true
						},
						{
							"name": "C",
							"prize": 2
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
					15,
					23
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
				"totalFs": 8,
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
						"row": 1
					}
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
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
							"name": "H2"
						}
					],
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
							"name": "L1"
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					42,
					16,
					28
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
				"globalMult": 8
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 91200,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 8000,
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
							"winWithoutMult": 1000,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 40000,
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
							"winWithoutMult": 5000,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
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
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 1600,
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
							"winWithoutMult": 200,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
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
							"multiplier": 8,
							"winWithoutMult": 5000,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 91200,
				"winLevel": 9
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 91200
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 8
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
							"name": "L2"
						},
						{
							"name": "L1"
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
							"name": "L1"
						},
						{
							"name": "H1"
						},
						{
							"name": "H2"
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
					12,
					44,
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
				"index": 11,
				"type": "setTotalWin",
				"amount": 91200
			},
			{
				"index": 12,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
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
							"name": "H2"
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
					34,
					20,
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
				"index": 14,
				"type": "updateGlobalMult",
				"globalMult": 11
			},
			{
				"index": 15,
				"type": "winInfo",
				"totalWin": 11000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 11000,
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
							"multiplier": 11,
							"winWithoutMult": 1000,
							"globalMult": 11,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 16,
				"type": "setWin",
				"amount": 11000,
				"winLevel": 9
			},
			{
				"index": 17,
				"type": "setTotalWin",
				"amount": 102200
			},
			{
				"index": 18,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
			},
			{
				"index": 19,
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
							"name": "H1"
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
							"name": "H1"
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
							"name": "H3"
						},
						{
							"name": "H3"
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
					58,
					4,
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
				"index": 20,
				"type": "setTotalWin",
				"amount": 102200
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
			},
			{
				"index": 22,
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
							"name": "H2"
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
						},
						{
							"name": "L1"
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
							"name": "H1"
						},
						{
							"name": "H2"
						}
					]
				],
				"paddingPositions": [
					25,
					7,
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
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 16
			},
			{
				"index": 24,
				"type": "winInfo",
				"totalWin": 120000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 80000,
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
							"multiplier": 16,
							"winWithoutMult": 5000,
							"globalMult": 16,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 32000,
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
							"multiplier": 16,
							"winWithoutMult": 2000,
							"globalMult": 16,
							"lineMultiplier": 1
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
							"globalMult": 16,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 25,
				"type": "setWin",
				"amount": 120000,
				"winLevel": 9
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 222200
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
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
						},
						{
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					27,
					21,
					36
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
				"globalMult": 22
			},
			{
				"index": 30,
				"type": "winInfo",
				"totalWin": 265100,
				"wins": [
					{
						"symbol": "H1",
						"kind": 3,
						"win": 44000,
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
							"multiplier": 22,
							"winWithoutMult": 2000,
							"globalMult": 22,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 110000,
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
							"multiplier": 22,
							"winWithoutMult": 5000,
							"globalMult": 22,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 110000,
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
							"multiplier": 22,
							"winWithoutMult": 5000,
							"globalMult": 22,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1100,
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
							"multiplier": 22,
							"winWithoutMult": 50,
							"globalMult": 22,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 31,
				"type": "setWin",
				"amount": 265100,
				"winLevel": 9
			},
			{
				"index": 32,
				"type": "setTotalWin",
				"amount": 487300
			},
			{
				"index": 33,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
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
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					24,
					16,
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
				"index": 35,
				"type": "updateGlobalMult",
				"globalMult": 27
			},
			{
				"index": 36,
				"type": "winInfo",
				"totalWin": 189000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 135000,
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
							"multiplier": 27,
							"winWithoutMult": 5000,
							"globalMult": 27,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 54000,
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
							"multiplier": 27,
							"winWithoutMult": 2000,
							"globalMult": 27,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 37,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 38,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 39,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 40,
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
					32,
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
				"totalFs": 8,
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
				]
			},
			{
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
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
							"name": "W",
							"wild": true,
							"multiplier": 1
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
							"name": "W",
							"wild": true,
							"multiplier": 1
						}
					]
				],
				"paddingPositions": [
					37,
					10,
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
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 8
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 82400,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 1600,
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
							"winWithoutMult": 200,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 40000,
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
							"winWithoutMult": 5000,
							"globalMult": 8,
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
							"winWithoutMult": 50,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 40000,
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
							"winWithoutMult": 5000,
							"globalMult": 8,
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
							"multiplier": 8,
							"winWithoutMult": 50,
							"globalMult": 8,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 82400,
				"winLevel": 9
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 82400
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 8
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
							"name": "L2"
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
					45,
					23,
					13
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
				"totalWin": 65650,
				"wins": [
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
						"symbol": "L3",
						"kind": 3,
						"win": 650,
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
							"winWithoutMult": 50,
							"globalMult": 13,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 65650,
				"winLevel": 9
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 148050
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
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
						}
					]
				],
				"paddingPositions": [
					42,
					16,
					22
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
				"globalMult": 19
			},
			{
				"index": 18,
				"type": "winInfo",
				"totalWin": 171000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 19000,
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
							"winWithoutMult": 1000,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 38000,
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
							"multiplier": 19,
							"winWithoutMult": 2000,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 9500,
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
							"multiplier": 19,
							"winWithoutMult": 500,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H3",
						"kind": 3,
						"win": 9500,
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
							"multiplier": 19,
							"winWithoutMult": 500,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 95000,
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
							"multiplier": 19,
							"winWithoutMult": 5000,
							"globalMult": 19,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 19,
				"type": "setWin",
				"amount": 171000,
				"winLevel": 9
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 319050
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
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
							"name": "L3"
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
							"name": "L3"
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
					6,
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
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 24
			},
			{
				"index": 24,
				"type": "winInfo",
				"totalWin": 126000,
				"wins": [
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1200,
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
							"multiplier": 24,
							"winWithoutMult": 50,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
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
						"symbol": "W",
						"kind": 3,
						"win": 120000,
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
							"winWithoutMult": 5000,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 25,
				"type": "setWin",
				"amount": 126000,
				"winLevel": 9
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 445050
			},
			{
				"index": 27,
				"type": "updateFreeSpin",
				"amount": 4,
				"total": 8
			},
			{
				"index": 28,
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
							"name": "L1"
						},
						{
							"name": "L2"
						},
						{
							"name": "L1"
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
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					16,
					41,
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
				"index": 29,
				"type": "updateGlobalMult",
				"globalMult": 29
			},
			{
				"index": 30,
				"type": "winInfo",
				"totalWin": 17400,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 5800,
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
							"multiplier": 29,
							"winWithoutMult": 200,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 5800,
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
							"winWithoutMult": 200,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L2",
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
						"symbol": "L2",
						"kind": 3,
						"win": 2900,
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
							"winWithoutMult": 100,
							"globalMult": 29,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 31,
				"type": "setWin",
				"amount": 17400,
				"winLevel": 9
			},
			{
				"index": 32,
				"type": "setTotalWin",
				"amount": 462450
			},
			{
				"index": 33,
				"type": "updateFreeSpin",
				"amount": 5,
				"total": 8
			},
			{
				"index": 34,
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
							"name": "L1"
						},
						{
							"name": "L1"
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
							"name": "H1"
						},
						{
							"name": "H1"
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
					46,
					40,
					67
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
				"type": "updateGlobalMult",
				"globalMult": 30
			},
			{
				"index": 36,
				"type": "setTotalWin",
				"amount": 462450
			},
			{
				"index": 37,
				"type": "updateFreeSpin",
				"amount": 6,
				"total": 8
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
							"name": "L1"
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
					]
				],
				"paddingPositions": [
					44,
					46,
					6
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
				"globalMult": 35
			},
			{
				"index": 40,
				"type": "winInfo",
				"totalWin": 218750,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 35000,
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
							"multiplier": 35,
							"winWithoutMult": 1000,
							"globalMult": 35,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L1",
						"kind": 3,
						"win": 7000,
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
							"multiplier": 35,
							"winWithoutMult": 200,
							"globalMult": 35,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 175000,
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
							"multiplier": 35,
							"winWithoutMult": 5000,
							"globalMult": 35,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "L3",
						"kind": 3,
						"win": 1750,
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
							"multiplier": 35,
							"winWithoutMult": 50,
							"globalMult": 35,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 41,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 42,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 43,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 44,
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
							"prize": 1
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
							"name": "C",
							"prize": 2
						},
						{
							"name": "H3"
						}
					]
				],
				"paddingPositions": [
					16,
					54,
					2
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
				"totalFs": 8,
				"positions": [
					{
						"reel": 0,
						"row": 2
					},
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
				"index": 3,
				"type": "updateFreeSpin",
				"amount": 0,
				"total": 8
			},
			{
				"index": 4,
				"type": "reveal",
				"board": [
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
							"name": "L2"
						},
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
					15,
					43,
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
				"index": 5,
				"type": "updateGlobalMult",
				"globalMult": 6
			},
			{
				"index": 6,
				"type": "winInfo",
				"totalWin": 25200,
				"wins": [
					{
						"symbol": "L1",
						"kind": 3,
						"win": 1200,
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
							"winWithoutMult": 200,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
						"kind": 3,
						"win": 12000,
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
							"winWithoutMult": 2000,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H1",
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
							"multiplier": 6,
							"winWithoutMult": 2000,
							"globalMult": 6,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 7,
				"type": "setWin",
				"amount": 25200,
				"winLevel": 9
			},
			{
				"index": 8,
				"type": "setTotalWin",
				"amount": 25200
			},
			{
				"index": 9,
				"type": "updateFreeSpin",
				"amount": 1,
				"total": 8
			},
			{
				"index": 10,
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
							"name": "H2"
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
					31,
					16,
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
				"globalMult": 14
			},
			{
				"index": 12,
				"type": "winInfo",
				"totalWin": 294000,
				"wins": [
					{
						"symbol": "H2",
						"kind": 3,
						"win": 14000,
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
							"multiplier": 14,
							"winWithoutMult": 1000,
							"globalMult": 14,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 70000,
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
							"multiplier": 14,
							"winWithoutMult": 5000,
							"globalMult": 14,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 70000,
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
							"multiplier": 14,
							"winWithoutMult": 5000,
							"globalMult": 14,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 70000,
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
							"multiplier": 14,
							"winWithoutMult": 5000,
							"globalMult": 14,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 70000,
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
							"multiplier": 14,
							"winWithoutMult": 5000,
							"globalMult": 14,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 13,
				"type": "setWin",
				"amount": 294000,
				"winLevel": 9
			},
			{
				"index": 14,
				"type": "setTotalWin",
				"amount": 319200
			},
			{
				"index": 15,
				"type": "updateFreeSpin",
				"amount": 2,
				"total": 8
			},
			{
				"index": 16,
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
						},
						{
							"name": "H1"
						}
					]
				],
				"paddingPositions": [
					1,
					12,
					24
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
				"totalWin": 8500,
				"wins": [
					{
						"symbol": "H3",
						"kind": 3,
						"win": 8500,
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
							"winWithoutMult": 500,
							"globalMult": 17,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 19,
				"type": "setWin",
				"amount": 8500,
				"winLevel": 8
			},
			{
				"index": 20,
				"type": "setTotalWin",
				"amount": 327700
			},
			{
				"index": 21,
				"type": "updateFreeSpin",
				"amount": 3,
				"total": 8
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
					36,
					0,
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
				"index": 23,
				"type": "updateGlobalMult",
				"globalMult": 24
			},
			{
				"index": 24,
				"type": "winInfo",
				"totalWin": 384000,
				"wins": [
					{
						"symbol": "W",
						"kind": 3,
						"win": 120000,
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
							"winWithoutMult": 5000,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 120000,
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
							"multiplier": 24,
							"winWithoutMult": 5000,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "H2",
						"kind": 3,
						"win": 24000,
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
							"winWithoutMult": 1000,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					},
					{
						"symbol": "W",
						"kind": 3,
						"win": 120000,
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
							"winWithoutMult": 5000,
							"globalMult": 24,
							"lineMultiplier": 1
						}
					}
				]
			},
			{
				"index": 25,
				"type": "wincap",
				"amount": 500000
			},
			{
				"index": 26,
				"type": "setTotalWin",
				"amount": 500000
			},
			{
				"index": 27,
				"type": "freeSpinEnd",
				"amount": 500000,
				"winLevel": 10
			},
			{
				"index": 28,
				"type": "finalWin",
				"amount": 500000
			}
		],
		"criteria": "wincap",
		"baseGameWins": 0.0,
		"freeGameWins": 5000.0
	}
];
