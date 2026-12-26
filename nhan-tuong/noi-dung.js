/* Lời văn trang Nhân tướng học. TỆP SINH TỰ ĐỘNG từ nguon/noi-dung.json và nguon/loi/ bằng nguon/ghep.cjs, đừng sửa tay.
 * Cấu trúc dữ liệu ghi ở đầu nguon/ghep.cjs. Ý dựa theo các sách tướng cũ đã hết bản quyền (xem LAY_TU_DAU), câu chữ do trang tự viết. */
(function (root) {
  'use strict';
  const ND = {
   "TRANG": {
    "ten": "Nhân tướng học",
    "nguoi": "bà Nhân",
    "tieuDe": "Nhân tướng học: mời ngồi, để bà xem nét mặt cho",
    "moTa": "Soi gương, chọn nét giống mình, bà Nhân nặn theo thành một khuôn mặt đất rồi kể bạn nghe về từng nét. Không xin ảnh, không lưu lựa chọn.",
    "moTaAnh": "Bà Nhân ngồi trên sập gỗ ngoài hiên, tay cầm kính lúp, bên cạnh là một khuôn mặt nặn bằng đất đang nhắm mắt.",
    "boQua": "Tới phần soi gương"
   },
   "MAN_DAU": {
    "loiMoi": [
     "Mời ngồi, để bà",
     "xem nét mặt cho"
    ],
    "phieuTieuDe": "Bạn chỉ cần một tấm gương",
    "namNet": {
     "chu": "Năm nét: mày, mắt, mũi, miệng, tai.",
     "tuViet": true
    },
    "khongAnh": {
     "chu": "Trang không xin ảnh, không bật máy quay, không lưu lựa chọn của bạn.",
     "tuViet": true
    },
    "noiThang": {
     "chu": "Đọc cho vui, để biết tục cũ. Nhìn mặt mà đoán tính người thì hay sai.",
     "tuViet": true
    }
   },
   "KET_QUA": {
    "tieuDe": "Khuôn mặt đất nung vừa ra lò",
    "khongPhaiBan": {
     "chu": "Đây là khuôn mặt đất nung ghép từ các nét bạn chọn, không phải chân dung của bạn.",
     "tuViet": true
    },
    "khoaHoc": {
     "chu": "Nói thẳng với bạn: các nghiên cứu tâm lý cho thấy ta nhìn mặt đoán tính người rất nhanh, nhưng hay đoán sai. Đừng dùng trang này để xét ai.",
     "nguon": [
      "TO15",
      "WT06",
      "NLM"
     ],
     "mucTin": "chắc"
    }
   },
   "CHU_DE": {
    "long": {
     "ten": "Tấm lòng",
     "goi": "tấm lòng",
     "diLam": [
      {
       "chu": "Làm việc chung mà có bạn thì bà đoán ai cũng yên tâm. Người mới vào còn bỡ ngỡ, chắc bạn ra ngồi cạnh, bày cho từng chút.",
       "tuViet": true
      },
      {
       "chu": "Có điều bạn hay nhận đỡ việc của người khác, còn việc mình thì ngại nhờ ai. Tới lượt bạn bận, bạn cứ hỏi một tiếng nhé.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Ai trong nhà thích ăn gì, ai sợ lạnh, chắc bạn nhớ hết. Bạn thương thì bạn lo cho, chứ ít khi nói ra.",
       "tuViet": true
      },
      {
       "chu": "Mà có khi người nhà đang đợi bạn nói một câu. Mâm cơm lo cho ai cũng đủ rồi, bạn nhớ để cả phần mình nhé.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Bạn mệt thì kín lắm, không vui cũng chẳng ai đoán ra. Người khác mệt thì bạn bảo nghỉ đi, tới mình thì bạn lại cố thêm chút nữa.",
       "tuViet": true
      },
      {
       "chu": "Người khác hay tới dựa vào bạn, còn bạn mệt thì ngại dựa vào ai. Có người hỏi bạn cần gì không thì bạn cứ nói thật ra.",
       "tuViet": true
      }
     ]
    },
    "tri": {
     "ten": "Cách nghĩ",
     "goi": "cách nghĩ",
     "diLam": [
      {
       "chu": "Việc mới thì bà đoán người ta chỉ một lần là bạn nắm được. Chỗ nào chưa ổn bạn cũng nhìn ra, nên giấy tờ chung hay được đưa bạn xem lại.",
       "tuViet": true
      },
      {
       "chu": "Có khi bạn nghĩ xong trước, người khác theo chưa kịp, bạn nhớ đợi họ một chút. Việc nào to quá thì hôm nay làm một phần, mai làm tiếp.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Ở nhà có gì đổi khác, chắc bạn biết trước tiên, từ cái ghế kê lại tới người hôm nay ít nói. Ai dặn gì, bà đoán bạn cũng nhớ.",
       "tuViet": true
      },
      {
       "chu": "Thấy chỗ nào bừa là bạn muốn dọn, mà nhà có người ở thì bừa một chút cũng chẳng sao. Còn bạn buồn thì người nhà chưa chắc đã thấy, vì ngoài mặt bạn vẫn như thường.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Tay chân nghỉ rồi mà cái đầu bạn chắc vẫn chạy. Chuyện ban ngày đã xong, tối về bạn vẫn nghĩ lại từ đầu.",
       "tuViet": true
      },
      {
       "chu": "Hôm nào thế thì bạn viết hết ra giấy rồi để đấy, mai tính. Với lại bạn cũng cần một chỗ quen, ngồi xuống là thấy yên.",
       "tuViet": true
      }
     ]
    },
    "chi": {
     "ten": "Cái chí",
     "goi": "cái chí",
     "diLam": [
      {
       "chu": "Lúc cả nhóm đang rối, bà đoán bạn chốt được một câu. Việc người khác né thì bạn nhận, nhận rồi làm thật.",
       "tuViet": true
      },
      {
       "chu": "Chỉ có điều bạn thấy việc là làm, có khi làm thay cả phần người khác. Có gì khó chịu thì bạn để qua đêm, sáng ra hãy trả lời.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Trong nhà có việc gì nặng, chắc bạn là người đứng ra làm trước. Người nhà lo cho bạn điều gì, bạn ít nói ra mà nhớ kỹ lắm.",
       "tuViet": true
      },
      {
       "chu": "Mà người nhà cũng muốn lo cho bạn đấy. Ai pha sẵn cốc nước, xới hộ bát cơm, bạn cứ ngồi yên mà nhận nhé.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Mệt mà bạn cũng chưa chịu đặt xuống, cứ gánh cho tới cuối đường. Ngồi vào việc thì bạn quên cả giờ cơm.",
       "tuViet": true
      },
      {
       "chu": "Xong việc rồi bạn cũng ít khi mừng cho mình. Bà nhắc bạn ngẩng lên cho mắt nghỉ, nhìn cái hoa ngoài sân một lúc.",
       "tuViet": true
      }
     ]
    },
    "loi": {
     "ten": "Lời ăn tiếng nói",
     "goi": "lời ăn tiếng nói",
     "diLam": [
      {
       "chu": "Phải đứng nói trước đông người, bà đoán bạn đỡ run hơn người khác. Điều khó bạn nói lại cho dễ, nên cả nhóm hay nhờ bạn viết, nhờ bạn nói hộ.",
       "tuViet": true
      },
      {
       "chu": "Có điều ai nhờ bạn cũng nhận, lại hay dồn hết sức ngay buổi sáng. Bạn để dành một ít cho buổi chiều nữa nhé.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Bạn bước vào là gian nhà vui lên, mà vẫn chào đủ từng người. Chuyện bạn kể có đầu có cuối nên ai cũng ngồi nghe.",
       "tuViet": true
      },
      {
       "chu": "Mải kể thì bạn dễ quên hỏi lại. Tối nay kể xong chuyện mình, bạn hỏi người ngồi bên một câu xem.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Có hôm nói cười cả ngày, tối về tới nhà bạn mới biết mình mệt. Sức thì bạn đã tiêu gần hết từ sáng rồi.",
       "tuViet": true
      },
      {
       "chu": "Những lúc ấy bạn cứ nói ít đi. Bạn nói êm một câu, người ta cũng nhớ.",
       "tuViet": true
      }
     ]
    },
    "nep": {
     "ten": "Nếp làm ăn",
     "goi": "nếp làm ăn",
     "diLam": [
      {
       "chu": "Việc chung mà có bạn thì người đứng đầu chắc đỡ lo, vì bạn nhớ việc, nhớ giờ. Bạn không làm ào ào, mà cuối tháng nhìn lại thì phần của bạn đã xong.",
       "tuViet": true
      },
      {
       "chu": "Việc chẳng ai chấm điểm bạn cũng làm kỹ, nên hay được giao thêm. Đi một mạch như thế thì bạn nhớ nghỉ giữa đường.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Với người nhà, bạn nói một lời thì giữ một lời. Tiền điện tiền nước, giỗ chạp trong họ, chắc bạn tính sẵn từ sớm cho cả nhà đỡ lo.",
       "tuViet": true
      },
      {
       "chu": "Có điều đang đà việc thì bạn dễ quên ở nhà. Với lại lo cho cả nhà rồi, lâu lâu bạn cũng nên chiều mình một bữa.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Mệt thì mệt, bà đoán bạn vẫn đúng giờ, vẫn làm cho hết phần. Nếp quen rồi nên bạn ít khi cho mình trái lịch.",
       "tuViet": true
      },
      {
       "chu": "Làm, ăn, chơi, ngủ, bạn vốn chia thứ nào cũng có phần. Thế thì đừng lấy phần nghỉ đem bù cho việc nhé.",
       "tuViet": true
      }
     ]
    },
    "hoa": {
     "ten": "Vẻ hiền hòa",
     "goi": "vẻ hiền hòa",
     "diLam": [
      {
       "chu": "Đi với ai bạn cũng bước được cùng nhịp. Người ta nói dài bạn vẫn ngồi nghe, không sốt ruột.",
       "tuViet": true
      },
      {
       "chu": "Chỉ khó ở chỗ từ chối, ai nhờ bạn cũng ngại lắc đầu. Lâu lâu bạn để người ta bước theo nhịp mình một hôm.",
       "tuViet": true
      }
     ],
     "nguoiNha": [
      {
       "chu": "Trong nhà mỗi người một tính, mà bà đoán ai cũng nói chuyện được với bạn. Bạn không bênh bên nào, có giận thì cũng chóng quên.",
       "tuViet": true
      },
      {
       "chu": "Có điều bạn chiều ý cả nhà rồi quên ý mình. Chuyện nào lặp tới lần thứ ba thì bạn nói ra, đừng bỏ qua nữa.",
       "tuViet": true
      }
     ],
     "lucMet": [
      {
       "chu": "Bạn mệt chắc ít ai hay, vì bạn nghe chuyện người ta thì nhiều mà ít kể chuyện mình. Nhìn vào cứ tưởng bạn vẫn thong thả.",
       "tuViet": true
      },
      {
       "chu": "Bạn quen để miếng ngon tới cuối bữa, nên chuyện vui cũng hay hoãn. Hôm nào mệt, bạn đem chuyện vui ấy ra luôn hôm ấy nhé.",
       "tuViet": true
      }
     ]
    }
   },
   "BO_PHAN": [
    {
     "id": "long-may",
     "ten": "Lông mày",
     "goi": "đôi mày",
     "tenSach": "Bảo thọ quan",
     "luot": 1,
     "thuTu": 1,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Đôi mày bạn giống dáng nào nhất?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Mình bắt đầu từ đôi mày. Nhìn kỹ hai đuôi mày giúp bà.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Nhìn dáng mày tự nhiên, đừng tính phần kẻ, tỉa hay phun. So đầu mày với đuôi mày xem ngang nhau, cao hơn hay thấp hơn. Rồi xem đuôi mày có dài quá khóe mắt không.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Xong đôi mày. Mình xuống đôi mắt.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "long-may/trang-non",
       "ten": "Mày trăng non",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "hoa",
        "tri"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Cong đều như vành trăng đầu tháng, nét mảnh, đuôi dài quá khóe mắt.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Uốn cong lên, vuốt mảnh lại, kéo đuôi dài ra.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3",
        "TTTG5",
        "LT2"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Cong như vành trăng đầu tháng. Nét mảnh mà đuôi dài quá cả khóe mắt.",
         "tuViet": true
        },
        "xua": {
         "chu": "Mày cong thế này, các cụ bảo là hay nói khẽ, mà nói câu nào trúng ý câu ấy.",
         "nguon": [
          "TTTB3",
          "TTTG5",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Các cụ còn khen người có nét mày này là sáng ý, anh em trong nhà thì vui hòa.",
         "nguon": [
          "TTTB3",
          "TTTG5",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Nhà đang căng mà có bạn về, chắc mâm cơm dễ thở hơn hẳn. Bạn nói một câu, thế là chẳng ai mất lòng.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Mày bạn cong như mảnh trăng đầu tháng. Hai người trong nhà đang giận nhau, chắc bạn nói nhỏ một câu là dịu.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Nhà hỏi tối nay ăn gì, bạn có hay bảo ăn gì cũng được không? Chiều mọi người thì vui thật, có điều món bạn thích cũng nên có người biết.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tối nay bạn thử gọi đúng một món mình thích ăn. Cả nhà được chiều rồi, giờ tới lượt bạn.",
         "tuViet": true
        },
        "chon": {
         "chu": "Ừ, cong vậy là ra mảnh trăng non rồi đấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "may_cong": 0.9,
        "may_day": -0.5,
        "may_dai": 0.6
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Thái thanh thần giám. Lời do trang viết."
      },
      {
       "id": "long-may/ngang",
       "ten": "Mày ngang",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi",
        "nep"
       ],
       "nhan": [
        "nhanh"
       ],
       "nhanRa": {
        "chu": "Đầu mày và đuôi mày gần bằng nhau, nhìn như một nét kẻ thẳng.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà kéo cho thẳng, đầu với đuôi ngang nhau.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Đầu với đuôi gần bằng nhau, nhìn như ai kẻ một nét thẳng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa gọi là mày chữ nhất, bảo rằng hay làm sớm, xong sớm, ít khi chần chừ.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Nét mày này ngày xưa được khen là sớm nên việc, học hành đỗ đạt cũng sớm.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Người ta còn bàn đi đường nào, chắc bạn đã tới nơi, dựng xe ngồi đợi rồi.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đôi mày ngang như một nét kẻ. Việc cuối tuần mới cần, bà đoán giữa tuần bạn đã làm xong.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đi với cả nhóm, bạn có hay ngoảnh lại thấy mọi người còn ở tít đằng sau không? Đi nhanh chẳng sao, có điều đi cùng nhau thì đường đỡ dài.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bạn đi trước thì nhớ ngoái lại một lần, xem có ai chưa kịp dắt xe ra không.",
         "tuViet": true
        },
        "chon": {
         "chu": "Thế là được một nét ngang, thẳng như mép chiếu.",
         "tuViet": true
        }
       },
       "hinh": {
        "may_cong": -0.8,
        "may_day": 0.1,
        "may_dai": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "long-may/kiem",
       "ten": "Mày kiếm",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi",
        "tri"
       ],
       "nhan": [
        "quyet"
       ],
       "nhanRa": {
        "chu": "Nét thẳng và dài, đuôi xếch lên cao hơn đầu mày.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo dài ra, rồi hất đuôi lên một chút.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3",
        "BG"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Thẳng và dài, tới đuôi thì xếch lên, cao hơn đầu.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa ví với thanh gươm, bảo rằng lúc cả đám đang rối thì hay đứng ra chốt việc.",
         "nguon": [
          "TTTB3",
          "BG"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Theo lời các cụ thì mày kiếm là người có uy, có hiểu biết, gánh được việc lớn. Thời trước, người như thế còn cầm được cả quân.",
         "nguon": [
          "TTTB3",
          "BG"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Mỗi người nói một kiểu, chắc bạn gom lại thành một câu. Nghe xong, ai cũng biết phải làm gì tiếp.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Nhìn đôi mày bạn xếch lên như thanh kiếm. Cả hội bàn mãi chưa biết đi đâu, bà đoán bạn nói một tiếng là đi.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có lần nào đang bực mà bạn quyết luôn, sáng hôm sau nghĩ lại thấy hơi vội không? Ai cũng có lúc thế, cơn bực nó hay giục mình.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đang bực thì bạn rót cốc nước đã, uống cạn rồi hãy quyết.",
         "tuViet": true
        },
        "chon": {
         "chu": "Hất lên một cái là ra lưỡi kiếm ngay.",
         "tuViet": true
        }
       },
       "hinh": {
        "may_cong": -0.4,
        "may_day": 0.2,
        "may_dai": 0.5,
        "may_nghieng": 0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Băng giám. Lời do trang viết."
      },
      {
       "id": "long-may/chu-bat",
       "ten": "Mày chữ bát",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "hoa",
        "long"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Đuôi mày thấp hơn đầu mày, như hai mái nhà.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Hạ hai đuôi mày xuống, như hai mái nhà.",
        "tuViet": true
       },
       "nguon": [
        "TTTG6",
        "TTTB3"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Hai đuôi xuôi xuống, thấp hơn đầu, trông như hai mái nhà.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ người xưa bảo là tính hòa, ai kể gì cũng chịu ngồi nghe.",
         "nguon": [
          "TTTG6",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Cũng chỗ khen ấy, người xưa còn bảo mày chữ bát là nét có phúc.",
         "nguon": [
          "TTTG6",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Ai có chuyện buồn, bà đoán hay ghé chỗ bạn trước. Bạn rót cho chén nước, chẳng trách người ta câu nào.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Hai bên mày bạn xuôi như hai mái nhà. Bạn bè có chuyện bực, chắc hay tìm tới bạn mà trút cho nhẹ lòng.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có ai nhờ mà bụng bạn không muốn, miệng vẫn gật không? Từ chối thì với ai cũng khó, mà từ chối một việc đâu có nghĩa là giận nhau.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới ai nhờ việc bạn không muốn, bạn thử nói câu này. Để mình nghĩ đã.",
         "tuViet": true
        },
        "chon": {
         "chu": "Dốc thế này là nước mưa chảy được sang hai bên rồi.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mày chữ bát thì người xưa nói không giống nhau, chỗ khen tính hòa, chỗ lại chê. Bà theo chỗ khen.",
         "nguon": [
          "TTTG6",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "may_cong": 0,
        "may_dai": 0.3,
        "may_nghieng": -0.9
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thái thanh thần giám."
      },
      {
       "id": "long-may/ngan-gon",
       "ten": "Mày ngắn gọn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "nep"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Đuôi mày dừng ngang khóe mắt hoặc sớm hơn, nét vẫn thanh.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Thu đuôi mày ngắn lại, nét vẫn giữ cho thanh.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Nét thanh mà ngắn, tới khóe mắt là đã dừng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ người xưa khen mày này là trọng lời hẹn, đã nhận lời ai thì không quên.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Đã hẹn thì chắc mưa bạn cũng tới. Ai gửi bạn việc gì, bà đoán chẳng phải nhắc lần hai.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Bạn có đôi mày ngắn mà gọn. Hứa hôm nào mang trả cái ô, bà đoán đúng hôm ấy bạn mang tới.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Việc nặng, bạn có hay làm một mình tới lúc mỏi nhừ rồi mới gọi người không? Bà hỏi vậy thôi, chứ được nhờ thì người ta cũng vui.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới có việc nặng, bạn rủ thêm một người ngay từ đầu, hai người làm cho nhanh.",
         "tuViet": true
        },
        "chon": {
         "chu": "Gọn rồi, thêm chút đất nữa là thừa.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mày ngắn thì các cụ có chỗ khen giữ lời hẹn, chỗ khác lại không khen. Bà kể bạn nghe chỗ khen.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "may_cong": 0.1,
        "may_day": 0.1,
        "may_dai": -0.9
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      },
      {
       "id": "long-may/ram",
       "ten": "Mày rậm",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi"
       ],
       "nhan": [
        "quyet"
       ],
       "nhanRa": {
        "chu": "Sợi dày, màu đậm, bản mày to, đứng xa vẫn thấy rõ.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà đắp dày thêm, cho lông mày to và đậm.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3",
        "TTTB2",
        "LT2"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Rậm, đậm, đứng xa đã thấy.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ các cụ gọi là mày hổ, bảo là gan dạ, dám làm.",
         "nguon": [
          "TTTB3",
          "TTTB2",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Nét thô mà có uy, cả đời dám làm, người xưa khen mày hổ là khen ở chỗ ấy.",
         "nguon": [
          "TTTB3",
          "TTTB2",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Việc cả bàn cúi mặt né, chắc bạn giơ tay nhận. Nhận rồi thì bạn làm thật.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đôi mày bạn vừa dày vừa đậm. Nồi canh đổ ra sàn, ai cũng đứng nhìn, chắc bạn đi lấy giẻ lau trước.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có lần nào giơ tay xong, về nhà bạn mới nghĩ sao mình lại nhận việc này không? Nhận hay không đều được, việc của cả bàn thì chẳng riêng của ai.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới trước khi giơ tay, bạn tự hỏi một câu đã, việc này có cần tới mình không.",
         "tuViet": true
        },
        "chon": {
         "chu": "Đậm thế này, bà phải lấy thêm một nắm đất nữa.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mày rậm thì người xưa có chỗ khen gan dạ, có chỗ lại chê hay chậm trễ. Bà theo chỗ khen.",
         "nguon": [
          "TTTB3",
          "TTTB2",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "may_cong": 0.1,
        "may_day": 1,
        "may_dai": 0.3,
        "may_nghieng": 0.1
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      }
     ],
     "viSao": {
      "chu": "Đôi mày che cho hai mắt như cái tán che nắng, người xưa ví vậy đấy. Các cụ còn xem chuyện anh em trong nhà ở chỗ này, nên bà cũng nhìn tới.",
      "nguon": [
       "TTTB2",
       "TTTB3",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "mat",
     "ten": "Mắt",
     "goi": "đôi mắt",
     "tenSach": "Giám sát quan",
     "luot": 1,
     "thuTu": 2,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Đôi mắt bạn gần với dáng nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Bạn nhìn thẳng vào gương, để mắt tự nhiên, đừng cười.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "So khóe trong với khóe ngoài xem bên nào cao hơn. Rồi xem mắt dài hay tròn. Một mí hay hai mí đều được, bà không hỏi chuyện ấy.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Đôi mắt xong rồi. Giờ tới cái mũi, bà xoay mặt cho bạn dễ nhìn.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "mat/phuong",
       "ten": "Mắt phượng",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri"
       ],
       "nhan": [
        "nhanh"
       ],
       "nhanRa": {
        "chu": "Dài và thanh, khóe ngoài cao hơn khóe trong một chút.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà kéo mắt dài ra, nâng đuôi mắt lên một chút.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Dài mà thanh, khóe ngoài lại cao hơn khóe trong một chút.",
         "tuViet": true
        },
        "xua": {
         "chu": "Mắt như vậy, các cụ bảo là bắt ý nhanh lắm.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Mắt đã dài lại sáng thì người xưa khen là lanh trí, đường công danh dễ nên.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Người ta mới kể nửa câu, chắc bạn đã đoán ra nửa sau. Trên tường có bức tranh treo hơi lệch, bạn cũng thấy ngay.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Mắt bạn dài, khóe ngoài hơi nhích lên. Bạn bè mới nháy một cái, bà đoán bạn đã hiểu họ định nói gì.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Ai đang kể dở, bạn có hay nói luôn đoạn cuối hộ người ta không? Đoán trúng thì vui, mà có khi người ta chỉ thích được kể.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nay nghe ai kể chuyện, đoán ra rồi bạn cũng cứ để họ kể cho hết câu.",
         "tuViet": true
        },
        "chon": {
         "chu": "Nâng khóe lên một tí là ra mắt phượng liền.",
         "tuViet": true
        }
       },
       "hinh": {
        "mat_dai": 0.7,
        "mat_mo": -0.2,
        "mat_nghieng": 0.6
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mat/tron",
       "ten": "Mắt to tròn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "tri"
       ],
       "nhan": [
        "cho"
       ],
       "nhanRa": {
        "chu": "Tròng mắt thấy rõ, bề cao với bề ngang không chênh nhiều.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Mở mắt to ra, bo cho tròn.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3",
        "TTTB2",
        "TTTG3",
        "RL1"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "To và tròn, nhìn vào thấy rõ cả tròng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa bảo mắt to là hiền, lại ham học nghề, cái gì cũng muốn biết.",
         "nguon": [
          "TTTB3",
          "TTTB2",
          "TTTG3",
          "RL1"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Ham học nên biết được nhiều thứ, người xưa còn khen mắt tròn như vậy nữa.",
         "nguon": [
          "TTTB3",
          "TTTB2",
          "TTTG3",
          "RL1"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Thấy ai đan rổ hay sửa quạt, chắc bạn sà vào xem rồi xin làm thử. Học được rồi thì bạn chỉ lại cho người khác, chẳng giữ riêng.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đôi mắt mở to, tròn như hòn bi. Ai nấu món gì lạ, bà đoán bạn hỏi cho ra cách làm rồi về chỉ lại cho cả nhà.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có khi nào bạn học món này chưa xong đã sang món khác không? Ham thì ai chẳng thế, món cũ vẫn nằm đó đợi mình.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đang học dở món gì, bạn chọn lấy một món thôi, làm cho xong trong tháng này.",
         "tuViet": true
        },
        "chon": {
         "chu": "Tròn xoe, như đang nhìn bà nặn đất vậy.",
         "tuViet": true
        }
       },
       "hinh": {
        "mat_dai": -0.2,
        "mat_mo": 0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Thái thanh thần giám. Lời do trang viết."
      },
      {
       "id": "mat/nho-dai",
       "ten": "Mắt dài thanh",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "hoa"
       ],
       "nhan": [
        "kin"
       ],
       "nhanRa": {
        "chu": "Mắt dài, mở nhẹ, hai khóe gần ngang nhau.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo mắt dài ra, khép nhẹ lại.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Dài và mở nhẹ thôi, hai khóe gần ngang nhau.",
         "tuViet": true
        },
        "xua": {
         "chu": "Ngày xưa người ta bảo mắt này ôn hòa, hay lặng lẽ để ý ai đang thiếu gì.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Bụng dạ nhân hậu, đó là lời các cụ khen riêng cho đôi mắt dài mà thanh.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Đám giỗ đông người, ai chưa có bát có đũa, chắc bạn thấy đầu tiên. Thấy rồi thì bạn đem tới tận tay, chẳng nói gì.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Bạn có đôi mắt dài mà mở nhẹ. Ai ngồi trúng chỗ nắng, bà đoán bạn kéo rèm lại trước khi họ kịp nhờ.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có chuyện không vui, bạn kể ra hay cứ lẳng lặng quét nhà cho qua? Nói hay không là ở bạn, có điều bạn im thì chẳng ai đoán ra.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nào không vui, bạn nói trước một câu cho nhà biết nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Bà khép nhẹ lại rồi, nhìn như đang nghe gió ngoài hiên.",
         "tuViet": true
        }
       },
       "hinh": {
        "mat_dai": 0.6,
        "mat_mo": -0.55,
        "mat_nghieng": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mat/hien-ngang",
       "ten": "Mắt cười",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "hoa"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Hai khóe gần ngang nhau, mí dưới hơi đầy, để yên vẫn như đang cười.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nâng mí dưới lên một chút, cho mắt như đang cười.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Để yên mà vẫn như đang cười.",
         "tuViet": true
        },
        "xua": {
         "chu": "Mắt như thế, người xưa bảo là hay bỏ qua cho người ta.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Nhìn ai cũng ngay ngắn, lòng thì rộng, các cụ quý mắt cười là quý ở đó.",
         "nguon": [
          "TTTB3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Ai lỡ tay làm vỡ cái chén, chắc bạn hỏi có đứt tay không trước đã.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đôi mắt bạn lúc nào cũng như sắp cười. Ai tới muộn bắt bạn đợi, chắc bạn hỏi đi đường có mệt không trước.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Người khác làm sai bạn bỏ qua nhanh, còn chính mình làm sai thì bạn nhớ tới bao giờ? Nhớ lâu hay mau, chuyện cũng đã qua rồi.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nào chính bạn lỡ tay làm vỡ chén, cũng nhẹ lời với mình như với người ta nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Đấy, bà mới nâng một tí mà mắt đã cười rồi.",
         "tuViet": true
        }
       },
       "hinh": {
        "mat_dai": 0.3,
        "mat_mo": 0,
        "mat_cuoi": 0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mat/duoi-xuong",
       "ten": "Mắt đuôi xuống",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "hoa",
        "long"
       ],
       "nhan": [
        "kin"
       ],
       "nhanRa": {
        "chu": "Khóe ngoài thấp hơn khóe trong một chút.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Hạ khóe ngoài xuống một chút, cho mắt dịu lại.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Khóe ngoài xuôi xuống, thấp hơn khóe trong một chút.",
         "tuViet": true
        },
        "xua": {
         "chu": "Bà nhìn thì nghĩ tới người chịu ngồi nghe, ai nói chậm cũng không sốt ruột.",
         "tuViet": true
        },
        "canh": {
         "chu": "Ai kể chuyện dài, kể đi kể lại, chắc bạn vẫn ngồi nghe. Bà đoán bạn chẳng nhìn đồng hồ lần nào.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khóe mắt bạn hơi xuôi xuống. Bạn bè gọi điện than thở cả buổi tối, chắc bạn vẫn nghe tới lúc họ nói xong.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Bạn nghe chuyện của người ta, thế đã có ai được nghe chuyện của bạn chưa? Chưa cũng không sao, chuyện của mình thì kể lúc nào cũng được.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới nghe người ta kể xong, bạn nhớ kể lại một chuyện của mình.",
         "tuViet": true
        },
        "chon": {
         "chu": "Dốc nhẹ như mái hiên nhà bà đây này.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mắt đuôi xuống thì người xưa không khen. Câu bà nói với bạn là bà nhìn rồi tự nghĩ ra.",
         "tuViet": true
        }
       },
       "hinh": {
        "mat_dai": 0.2,
        "mat_mo": 0.1,
        "mat_nghieng": -0.7
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      }
     ],
     "viSao": {
      "chu": "Người xưa bảo gốc của cả người nằm ở đôi mắt. Các cụ xem ánh mắt có sáng, nhìn có thẳng không, nên bà nhìn chỗ này cũng kỹ hơn một chút.",
      "nguon": [
       "LT2",
       "TTTB2"
      ],
      "mucTin": "khá chắc"
     }
    },
    {
     "id": "mui",
     "ten": "Mũi",
     "goi": "mũi",
     "tenSach": "Thẩm biện quan",
     "luot": 1,
     "thuTu": 3,
     "gocXoay": [
      0,
      70
     ],
     "cauHoi": {
      "chu": "Mũi bạn gần với dáng nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Bạn nhìn thẳng trước đã, rồi quay nghiêng một chút.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Nhìn thẳng để xem đầu mũi và hai cánh. Muốn thấy sống mũi thì quay nghiêng, cầm thêm một gương nhỏ. Không cần chụp ảnh.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Có mũi rồi. Bạn ngậm miệng lại tự nhiên, bà nặn miệng.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "mui/treo-mat",
       "ten": "Mũi treo mật",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Sống mũi thẳng, nở dần xuống dưới, đầu mũi tròn đầy như giọt nước sắp rơi, hai cánh gọn.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà dựng sống mũi lên, nặn đầu mũi cho tròn.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "LT2",
        "PKB"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Thẳng từ trên xuống, nở dần ra, đầu tròn như giọt nước sắp rơi.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ gọi là túi mật treo, bảo là hay để dành.",
         "nguon": [
          "TTTB4",
          "LT2",
          "PKB"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Chuyện làm ăn thì người xưa bảo có nét mũi này, lúc đang sung sức là lúc vẻ vang nhất.",
         "nguon": [
          "TTTB4",
          "LT2",
          "PKB"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Thùng gạo trong nhà chưa cạn, chắc bạn đã đong đầy lại. Tháng này còn chưa hết, bạn đã lo sang tháng sau.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Sống mũi bạn thẳng, đầu mũi tròn đầy. Có gói bánh ngon, bà đoán bạn ăn một nửa, nửa kia cất cho hôm sau.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lần cuối bạn mua một món chỉ để mình vui là bao giờ? Mới hôm qua hay lâu lắm rồi cũng được, đồ mua cho vui thì chẳng cần lý do.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bạn để dành quen rồi, tháng này mua một món chỉ để cho mình vui thôi.",
         "tuViet": true
        },
        "chon": {
         "chu": "Tròn rồi, bà buông tay thôi, không nó rơi mất.",
         "tuViet": true
        }
       },
       "hinh": {
        "mui_song_cao": 0.3,
        "mui_dau_tron": 0.7,
        "mui_canh_rong": -0.2,
        "mui_hech": -0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Việt Nam phong tục. Lời do trang viết."
      },
      {
       "id": "mui/ong-truc",
       "ten": "Mũi ống trúc",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep",
        "chi"
       ],
       "nhan": [
        "ben"
       ],
       "nhanRa": {
        "chu": "Sống mũi thẳng, bề ngang trên dưới gần đều, đầu mũi không nhọn.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà dựng sống mũi cao và đều, thẳng như đoạn trúc.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "LT2",
        "XF2"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Thẳng một mạch, trên dưới gần đều nhau, đầu không nhọn.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa ví với ống trúc, bảo là làm việc có trước có sau, chậm mà đều.",
         "nguon": [
          "TTTB4",
          "LT2",
          "XF2"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Tới giữa đời thì dựng nên cơ nghiệp, làm ăn hưng thịnh, các cụ khen mũi ống trúc tới mức ấy đấy.",
         "nguon": [
          "TTTB4",
          "LT2",
          "XF2"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Dọn cái tủ thôi, chắc bạn cũng làm xong ngăn này mới sang ngăn kia. Tới chiều mở ra, ngăn nào cũng gọn.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Sống mũi bạn thẳng và đều như ống trúc. Nhìn bạn làm một tháng thì thấy chậm, nhìn mười năm mới thấy việc đâu ra đấy.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đang làm một mạch, bạn có nhớ ra là mình cần ngồi nghỉ không? Nhớ hay quên thì việc vẫn còn đấy, nó không chạy đi đâu.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đường dài cũng có quán nước mà. Xong mỗi khúc việc, bạn ngồi nghỉ một lát nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Vuốt xong trông như đoạn trúc bà trồng ngoài ngõ.",
         "tuViet": true
        }
       },
       "hinh": {
        "mui_song_cao": 0.8,
        "mui_dau_tron": 0.1,
        "mui_canh_rong": -0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mui/dau-tron",
       "ten": "Mũi đầu tròn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long"
       ],
       "nhan": [
        "cho"
       ],
       "nhanRa": {
        "chu": "Sống mũi thoai thoải, đầu mũi và hai cánh đều tròn đầy.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà nặn đầu mũi cho tròn, nong hai cánh mũi ra một chút.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "TQD"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Sống thoai thoải, xuống tới đầu thì tròn đầy, hai cánh cũng tròn.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ bảo đầu mũi tròn thế này là dễ tính.",
         "nguon": [
          "TTTB4",
          "TQD"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Bụng lành, chẳng hại ai, người xưa khen vậy. Họ còn bảo từ giữa đời trở đi, nhà cửa càng ngày càng thịnh.",
         "nguon": [
          "TTTB4",
          "TQD"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Ai mượn cái gì chắc bạn cũng đưa, chẳng ghi sổ bao giờ. Thế là nhà bạn hay có người ghé, trước cửa toàn dép.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đầu mũi bạn tròn, hai cánh cũng đầy. Hàng xóm sang xin nắm hành, bà đoán bạn đưa cả bó.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Mâm có miếng ngon, bạn có hay gắp sang bát người khác trước không? Nhường cũng vui, mà thỉnh thoảng được ăn miếng ấy cũng vui.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bữa tới có nồi cá kho ngon, bạn gắp cho mình khúc giữa một lần xem sao.",
         "tuViet": true
        },
        "chon": {
         "chu": "Nó tròn như viên bột bà nặn bánh trôi vậy.",
         "tuViet": true
        }
       },
       "hinh": {
        "mui_song_cao": -0.6,
        "mui_dau_tron": 0.9,
        "mui_canh_rong": 0.7
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Thần tướng thiết quan đao. Lời do trang viết."
      },
      {
       "id": "mui/nho-gon",
       "ten": "Mũi nhỏ gọn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri",
        "nep"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Mũi ngắn vừa, hai cánh hẹp, sống mũi vẫn thẳng.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Thu hai cánh lại, giữ sống mũi cho ngay.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "TTTG6"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Nhỏ và gọn, hai cánh hẹp mà sống vẫn thẳng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ người xưa khen mũi này là làm gì cũng liệu vừa đủ.",
         "nguon": [
          "TTTB2",
          "TTTG6"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Mắt với miệng cũng nhỏ nhắn, ngay ngắn như mũi thì các cụ khen là lanh trí, đủ ăn đủ mặc.",
         "nguon": [
          "TTTB2",
          "TTTG6"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Đi xa ba ngày, chắc bạn xếp vừa khít một túi. Tới nơi mở ra, chẳng thừa cái áo nào mà cũng không thiếu thứ gì.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Cái mũi bạn nhỏ mà gọn. Nấu cơm cho mấy người ăn, bà đoán bạn đong là vừa, nồi ít khi còn thừa.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Gặp việc lớn quá, bạn có muốn làm hết luôn trong một buổi không? Ai nhìn việc to mà chẳng muốn cho xong sớm.",
         "tuViet": true
        },
        "dan": {
         "chu": "Việc lớn thì bạn chia ra từng buổi, xong buổi nào gạch buổi ấy.",
         "tuViet": true
        },
        "chon": {
         "chu": "Vừa rồi, gọn trong đầu ngón tay bà.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mũi nhỏ thì người xưa chỉ khen khi cả mắt, miệng cũng nhỏ và ngay ngắn. Chỗ nói riêng cái mũi thì lại không khen.",
         "nguon": [
          "TTTB2",
          "TTTG6"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "mui_song_cao": 0,
        "mui_dau_tron": -0.4,
        "mui_canh_rong": -0.8,
        "mui_hech": 0.1
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      },
      {
       "id": "mui/hech",
       "ten": "Mũi hơi hếch",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long"
       ],
       "nhan": [
        "cho"
       ],
       "nhanRa": {
        "chu": "Đầu mũi hơi hướng lên, quay nghiêng là thấy rõ nhất.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nâng đầu mũi lên một chút.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "XF2",
        "LT2",
        "TQD"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Đầu mũi hơi hướng lên, quay nghiêng là thấy rõ nhất.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa có chỗ bảo mũi này hay cho, có gì cũng đem chia.",
         "nguon": [
          "TTTB2",
          "XF2",
          "LT2",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Được trái mít chín, chắc bạn bổ ra gọi cả xóm sang. Chia hết một lượt rồi bạn mới ăn phần mình.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Nhìn nghiêng thì đầu mũi bạn hơi hếch. Mở gói kẹo ra, bà đoán bạn mời một vòng rồi mới bóc cho mình.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Chia phần cho mọi người xong, có hôm nào bạn nhìn lại thì chẳng còn gì cho mình không? Có cũng chẳng sao, chỉ sợ mọi người tưởng bạn không thích ăn.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới có món gì ngon, bạn cất cho mình một phần trước, rồi hãy gọi cả xóm.",
         "tuViet": true
        },
        "chon": {
         "chu": "Thế là vừa, bà không nhấc thêm nữa.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng mũi hơi hếch thì người xưa có chỗ khen hay cho, có chỗ lại chê. Bà lấy chỗ khen.",
         "nguon": [
          "TTTB2",
          "XF2",
          "LT2",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "mui_dau_tron": 0.3,
        "mui_canh_rong": 0.1,
        "mui_hech": 0.9
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      },
      {
       "id": "mui/co-go",
       "ten": "Sống mũi có gờ",
       "tuyChon": false,
       "goc": "mot-phan",
       "chuDe": [
        "chi",
        "long"
       ],
       "nhan": [
        "quyet"
       ],
       "nhanRa": {
        "chu": "Quay nghiêng thấy giữa sống mũi nhô nhẹ.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Đắp thêm một chút đất ở giữa sống mũi.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "LT2"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Nhìn nghiêng thì thấy khúc giữa nhô nhẹ lên.",
         "tuViet": true
        },
        "xua": {
         "chu": "Nét này thì các cụ bảo là ai giúp mình thì nhớ lâu.",
         "nguon": [
          "TTTB4",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Người xưa khen sống mũi này gọn trong ba chữ thôi, là sống có nghĩa.",
         "nguon": [
          "TTTB4",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Ai giúp bạn một lần, chắc mười năm sau bạn vẫn nhắc. Còn đường mình đi thì bà đoán bạn tự chọn lấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Sống mũi bạn có cái gờ nhẹ ở giữa. Ai cho bạn đi nhờ một hôm mưa, bà đoán tới giờ bạn vẫn nhớ tên.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Gặp chuyện lớn, bạn hỏi ý người ta trước, hay quyết xong rồi mới kể? Đường của bạn thì bạn chọn, nghe thêm một câu cũng chẳng mất gì.",
         "tuViet": true
        },
        "dan": {
         "chu": "Trước khi quyết việc lớn, bạn hỏi thử một người hay cãi với mình xem.",
         "tuViet": true
        },
        "chon": {
         "chu": "Có cái gờ rồi, ngón tay bà lướt qua là vấp.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng sống mũi có gờ thì người xưa chỉ khen có một câu, mấy chỗ khác không khen. Còn chuyện tự chọn đường đi là bà nói thêm.",
         "nguon": [
          "TTTB4",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "mui_song_cao": 0.3,
        "mui_go": 0.8,
        "mui_hech": -0.2
       },
       "nhanNguon": "Sách chỉ có một phần ý này (Thần tướng toàn biên), còn lại do trang viết."
      }
     ],
     "viSao": {
      "chu": "Cái mũi đứng ngay giữa mặt, các cụ ví như ngọn núi ở giữa. Người xưa nhìn vào đây để nói chuyện làm ăn.",
      "nguon": [
       "TTTB2",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "mieng",
     "ten": "Miệng và môi",
     "goi": "miệng",
     "tenSach": "Xuất nạp quan",
     "luot": 1,
     "thuTu": 4,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Miệng bạn lúc ngậm tự nhiên giống dáng nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Ngậm miệng như lúc đang ngồi một mình.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Đừng cười, đừng tính phần son. Xem khóe môi, bề ngang của miệng, rồi độ dày của hai môi.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Còn đôi tai nữa là đủ. Bạn vén tóc lên nhé.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "mieng/chu-tu",
       "ten": "Miệng chữ tứ",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "loi",
        "tri"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Hai môi cân nhau, khóe miệng rõ góc và hơi hướng lên, vuông vắn như chữ tứ viết bằng chữ Hán.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nắn hai khóe cho có góc, giữ hai môi cân nhau.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "LT2"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Hai môi cân nhau, khóe có góc và hơi hướng lên. Vuông vắn như chữ tứ viết bằng chữ Hán.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ nhìn cái miệng này thì bảo là thích chữ nghĩa.",
         "nguon": [
          "TTTB4",
          "LT2"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Lanh trí, nhiều tài, lại có duyên văn chương, người xưa khen miệng chữ tứ chẳng tiếc lời.",
         "nguon": [
          "TTTB4",
          "LT2"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Nhà ai cưới, ai khai trương, chắc cũng tìm bạn nhờ viết hộ tấm thiệp. Chữ nào ra chữ nấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khóe miệng bạn có góc hẳn hoi, như nét chữ viết ngay ngắn. Ai bí một câu chúc, bà đoán hỏi bạn là có liền.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Ai nhờ viết bạn cũng nhận, hay có lúc bạn cũng lắc đầu? Giúp được người ta thì vui, mà giờ của bạn cũng có hạn thôi.",
         "tuViet": true
        },
        "dan": {
         "chu": "Viết được thì nhiều người nhờ. Tuần này bạn chỉ nhận một việc thôi nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Ừ, góc nào ra góc nấy, như bà đóng khuôn bánh.",
         "tuViet": true
        }
       },
       "hinh": {
        "mieng_rong": 0.1,
        "moi_tren": 0.4,
        "moi_duoi": 0.3,
        "khoe_mieng": 0.2,
        "mieng_goc": 0.9
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Liễu Trang tướng pháp. Lời do trang viết."
      },
      {
       "id": "mieng/trang-ngua",
       "ten": "Miệng trăng ngửa",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri",
        "loi"
       ],
       "nhan": [
        "kin"
       ],
       "nhanRa": {
        "chu": "Khóe môi cong lên thấy rõ, để yên vẫn như đang cười.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà uốn hai khóe miệng cong lên, như vành trăng nằm ngửa.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Hai khóe cong lên thấy rõ, chưa cười mà đã như cười rồi.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa ví với vành trăng nằm ngửa, bảo là đọc nhiều mà không khoe.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Chữ nghĩa đầy một bụng, đi đâu cũng được tiếng khen, các cụ nói về cái miệng này như vậy.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Mới gặp, chắc người ta tưởng bạn chỉ hay cười. Ngồi thêm một lúc mới biết bạn đọc nhiều tới vậy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khóe miệng bạn cong lên như vành trăng. Cười thì ai cũng thấy, còn đọc được những gì thì bà đoán bạn ít kể.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lúc bạn buồn có ai nhìn ra không, hay thấy cái miệng ấy người ta cứ tưởng là vui? Bà hỏi thế thôi, buồn thì ai cũng có lúc.",
         "tuViet": true
        },
        "dan": {
         "chu": "Miệng cười sẵn nên ít ai biết lúc bạn buồn. Hôm nào buồn thì bạn cứ nói ra.",
         "tuViet": true
        },
        "chon": {
         "chu": "Bà chưa kể gì mà cái miệng này đã cười trước rồi.",
         "tuViet": true
        }
       },
       "hinh": {
        "mieng_rong": 0.2,
        "moi_duoi": 0.2,
        "khoe_mieng": 0.9
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mieng/nho-nhan",
       "ten": "Miệng nhỏ nhắn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri",
        "loi"
       ],
       "nhan": [
        "kin"
       ],
       "nhanRa": {
        "chu": "Hai khóe môi không ra tới chỗ thẳng dưới con ngươi, nằm gần cánh mũi hơn.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Thu hai khóe miệng vào một chút.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "PKB"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Nhỏ thôi, hai khóe nằm gần cánh mũi, chưa ra tới dưới con ngươi.",
         "tuViet": true
        },
        "xua": {
         "chu": "Miệng nhỏ như thế, các cụ bảo là nói ít mà nói êm.",
         "nguon": [
          "TTTB2",
          "PKB"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Nếu mắt với mũi cũng nhỏ mà ngay ngắn như miệng, người xưa khen thêm là lanh trí.",
         "nguon": [
          "TTTB2",
          "PKB"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Họp cả buổi, chắc bạn nói đúng một câu. Vậy mà ai về cũng nhớ câu ấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Cái miệng bạn nhỏ, khóe thu vào gần cánh mũi. Bà đoán bạn nói không nhiều, mà người ta nhớ lâu.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có khi nào bạn nói rồi mà cả bàn không ai nghe thấy không? Chỗ đông thì ồn, câu hay mấy cũng dễ lọt mất.",
         "tuViet": true
        },
        "dan": {
         "chu": "Chuyện nào quan trọng thì bạn nói to lên một chút, và nói hai lần nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Miệng nhỏ thế này, bạn nói câu nào chắc bà phải lắng tai câu ấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "mieng_rong": -0.8,
        "moi_tren": 0.2,
        "moi_duoi": 0.3,
        "khoe_mieng": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "mieng/rong",
       "ten": "Miệng rộng",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "loi"
       ],
       "nhan": [
        "noi"
       ],
       "nhanRa": {
        "chu": "Khóe miệng ra tới chỗ thẳng dưới con ngươi hoặc xa hơn, khép lại vẫn gọn.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo hai khóe miệng rộng ra, khép lại cho gọn.",
        "tuViet": true
       },
       "nguon": [
        "TTTB6",
        "LT2",
        "XF6"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Hai khóe ra tới chỗ thẳng dưới con ngươi, vậy mà khép lại vẫn gọn.",
         "tuViet": true
        },
        "xua": {
         "chu": "Gặp miệng rộng, người xưa hay nghĩ tới người thích hát, kể chuyện có đầu có cuối.",
         "nguon": [
          "TTTB6",
          "LT2",
          "XF6"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Miệng rộng mà đi với mắt sáng thì các cụ còn khen là có duyên văn chương.",
         "nguon": [
          "TTTB6",
          "LT2",
          "XF6"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Đám cưới mà có cây đàn, chắc bạn hát được ba bài. Tới lúc bạn kể chuyện thì người nghe để nguội cả trà.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Miệng bạn rộng, khép lại thì gọn. Ngồi cạnh bạn chắc vui, hết bài hát lại sang chuyện kể.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Hôm nào vui quá, về tới nhà bạn có khản cả giọng không? Vui thì cứ vui, cái giọng nó cũng biết mệt đấy.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hát hết đám rồi thì tối về bạn cho giọng nghỉ, ngồi im uống chén trà.",
         "tuViet": true
        },
        "chon": {
         "chu": "Đấy, bà miết một đường dài là ra cái miệng này.",
         "tuViet": true
        }
       },
       "hinh": {
        "mieng_rong": 0.9,
        "moi_tren": 0.1,
        "moi_duoi": 0.2,
        "khoe_mieng": 0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên, Liễu Trang tướng pháp và Hứa Phụ tướng pháp. Lời do trang viết."
      },
      {
       "id": "mieng/moi-day",
       "ten": "Môi đầy",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long"
       ],
       "nhan": [
        "kin"
       ],
       "nhanRa": {
        "chu": "Môi trên và môi dưới đều dày.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Đắp cho hai môi đầy lên.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4",
        "LT3",
        "TQD"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Môi trên dày, môi dưới cũng dày như thế.",
         "tuViet": true
        },
        "xua": {
         "chu": "Môi đầy thì người xưa bảo là ít nói, thương ai thì thương bằng việc làm.",
         "nguon": [
          "TTTB4",
          "LT3",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Trong các cụ, người thì khen môi đầy là trung tín, người lại khen là có hiếu, có nghĩa.",
         "nguon": [
          "TTTB4",
          "LT3",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Lời thương chắc bạn không hay nói. Bạn vá xong cái áo rồi treo lại chỗ cũ, để người ta tự thấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Đôi môi bạn đầy, người xưa bảo là ít nói. Thương ai thì bạn cứ lẳng lặng làm cho người ta.",
         "nguon": [
          "TTTB4",
          "LT3",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "hoi": {
         "chu": "Thương ai bạn có nói thành lời không, hay sửa xong cái vòi nước rồi đi luôn? Đường nào cũng là thương, có điều lời nói thì người ta nghe được ngay.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới làm giúp ai xong, bạn nói thêm một câu thương nhé. Có người đang đợi câu ấy.",
         "tuViet": true
        },
        "chon": {
         "chu": "Đôi môi đầy thế này, chắc bà hỏi ba câu bạn mới đáp một câu.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng môi đầy thì các cụ mỗi người nói một kiểu, người khen, người lại không. Bà nghe theo lời khen.",
         "nguon": [
          "TTTB4",
          "LT3",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "mieng_rong": 0.1,
        "moi_tren": 0.9,
        "moi_duoi": 0.9
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên và Liễu Trang tướng pháp."
      },
      {
       "id": "mieng/moi-mong",
       "ten": "Môi mỏng",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "loi"
       ],
       "nhan": [
        "noi"
       ],
       "nhanRa": {
        "chu": "Cả hai môi mỏng, đường viền rõ.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà làm hai môi mỏng lại, giữ đường viền cho rõ.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Cả hai môi đều mỏng, đường viền rõ như kẻ bằng bút.",
         "tuViet": true
        },
        "xua": {
         "chu": "Môi gọn thế này, bà nhìn thì nghĩ tới người kể chuyện nhanh, câu nào ra câu nấy.",
         "tuViet": true
        },
        "canh": {
         "chu": "Đang bữa cơm, chắc bạn mới kể dăm câu đã tới đoạn cười. Thế là cả bàn cười, quên cả gắp.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Môi bạn mỏng, viền rõ, nên bà nghĩ tới người nói gọn. Chuyện dài tới đâu, chắc bạn kể cũng chỉ còn vài câu.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Mải kể, có hôm nào bạn quên hỏi lại người ngồi nghe không? Người ta cười theo bạn, mà có khi trong bụng cũng đang có chuyện muốn kể.",
         "tuViet": true
        },
        "dan": {
         "chu": "Kể xong một chuyện, bạn dừng lại hỏi người ta: còn bạn thì sao.",
         "tuViet": true
        },
        "chon": {
         "chu": "Miết nhẹ một đường thôi là ra, bà không đắp thêm nữa.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng môi mỏng thì người xưa không khen. Chuyện kể nhanh kể gọn là bà nhìn mà nghĩ ra.",
         "tuViet": true
        }
       },
       "hinh": {
        "mieng_rong": 0.1,
        "moi_tren": -0.8,
        "moi_duoi": -0.8
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      }
     ],
     "viSao": {
      "chu": "Các cụ gọi miệng là cái cửa, lời nói từ đấy mà ra. Ai nói năng ngay ngắn, không bịa chuyện, thì các cụ bảo là có khẩu đức.",
      "nguon": [
       "TTTB4"
      ],
      "mucTin": "khá chắc"
     }
    },
    {
     "id": "tai",
     "ten": "Tai",
     "goi": "tai",
     "tenSach": "Thái thính quan",
     "luot": 1,
     "thuTu": 5,
     "gocXoay": [
      0,
      57
     ],
     "cauHoi": {
      "chu": "Nhìn thẳng vào gương, tai bạn trông thế nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Bạn vén tóc lên, rồi quay mặt thẳng vào gương.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Xem hai vành tai hiện ra nhiều hay ít, chóp tai cao hay thấp so với đuôi mày, dái tai dày hay nhỏ. Bỏ qua lỗ xỏ khuyên.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Hết năm chỗ rồi. Bạn ngồi chờ một chút, uống miếng nước đi.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "tai/dai-day",
       "ten": "Dái tai dày",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long"
       ],
       "nhan": [
        "cho"
       ],
       "nhanRa": {
        "chu": "Dái tai tròn, đầy, trễ xuống như giọt nước.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà đắp dái tai dày thêm, tròn như giọt nước.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Dái tai tròn, đầy, trễ xuống như giọt nước.",
         "tuViet": true
        },
        "xua": {
         "chu": "Ngày xưa các cụ nhìn dái tai dày thì bảo là hay sang đỡ việc cho hàng xóm.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Đủ ăn đủ mặc, sống có nhân có nghĩa, người xưa thấy dái tai đầy là khen hai điều ấy.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Nhà ai có việc, chắc bạn sang rửa bát từ sớm. Tới lượt nhà bạn thì cả xóm kéo sang.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Dái tai bạn dày, trễ xuống như giọt nước. Đám nào cần người, bà đoán bạn có mặt từ lúc chưa ai bắc nồi.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Người ta muốn trả ơn, bạn có nhận không, hay bảo có gì đâu rồi về? Đằng nào thì người ta cũng nhớ là bạn đã sang.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần tới có ai trả ơn thì bạn cứ nhận, đừng xua tay nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Đấy, bà gắn thêm viên đất tròn xuống dưới là vừa.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_dai": 1,
        "tai_to": 0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "tai/ap-sat",
       "ten": "Tai áp sát đầu",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi",
        "nep"
       ],
       "nhan": [
        "quyet",
        "giu"
       ],
       "nhanRa": {
        "chu": "Nhìn thẳng vào gương thấy rất ít vành tai.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà ép hai vành tai vào sát đầu.",
        "tuViet": true
       },
       "nguon": [
        "TQD"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Nép sát vào đầu, nhìn thẳng chỉ thấy một chút vành.",
         "tuViet": true
        },
        "xua": {
         "chu": "Tai nép như vậy, các cụ bảo là giữ nếp cũ trong nhà, đã định thì làm tới cùng.",
         "nguon": [
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Cơ nghiệp đời trước để lại, người xưa bảo tai này giữ được, mà trong bụng lại có chí.",
         "nguon": [
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Nước chấm của bà ngoại, chắc bạn vẫn pha đúng từng thìa. Ai bàn thêm bớt gì, bạn cũng pha y như cũ.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Tai bạn áp sát đầu, nhìn thẳng gần như không thấy. Nếp nhà có từ đời nào, bà đoán bạn vẫn giữ nguyên.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Ra quán, bạn có gọi món lạ bao giờ không, hay lần nào cũng món quen ấy? Món quen thì yên bụng, món lạ thì vui miệng, đằng nào cũng no.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tuần này bạn thử một món chưa ai trong nhà nấu bao giờ.",
         "tuViet": true
        },
        "chon": {
         "chu": "Vành tai nép kỹ thế này, bà nhìn mãi mới thấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_venh": -0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng thiết quan đao. Lời do trang viết."
      },
      {
       "id": "tai/venh",
       "ten": "Tai đón gió",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "tri"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Nhìn thẳng thấy rõ cả hai vành tai.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà mở hai vành tai ra, như cánh buồm đón gió.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Hai vành mở ra thấy rõ, như cánh buồm đón gió.",
         "tuViet": true
        },
        "xua": {
         "chu": "Bà nhìn thì nghĩ tới người hay nghe, ai nói gì cũng lọt vào tai.",
         "tuViet": true
        },
        "canh": {
         "chu": "Hồi nhỏ, người lớn nói chuyện với nhau, chắc bạn ngồi bên nghe lỏm. Thế mà học được khối điều.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Nhìn thẳng đã thấy cả hai vành tai bạn. Bà nghĩ tới người hay nghe, chuyện của ai cũng nhặt được một điều.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Nghe mười chuyện thì tới hôm sau bạn còn giữ được mấy chuyện? Nhiều hay ít cũng được, lúc ngồi nghe là đã vui rồi.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nay nghe được mười chuyện thì bạn giữ lại một chuyện đáng giữ thôi.",
         "tuViet": true
        },
        "chon": {
         "chu": "Hai vành tai mở thế này, bà nói thầm chắc bạn cũng nghe ra.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng đôi tai đón gió thì các cụ không khen, nên bà không theo. Bà nhìn rồi tự nghĩ ra câu của mình.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_venh": 0.9,
        "tai_to": 0.2
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      },
      {
       "id": "tai/quan-co",
       "ten": "Tai tròn nhỏ",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi",
        "nep"
       ],
       "nhan": [
        "quyet"
       ],
       "nhanRa": {
        "chu": "Tai nhỏ, tròn, vành trong vành ngoài rõ, như quân cờ.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà thu vành tai nhỏ lại, tròn như quân cờ.",
        "tuViet": true
       },
       "nguon": [
        "TTTB4"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Nhỏ mà tròn, vành trong vành ngoài rõ ràng, trông như quân cờ.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa ví tai này với quân cờ, bảo là việc của mình thì tự tay làm.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Tay trắng mà dựng nên cơ nghiệp, các cụ khen tai quân cờ đúng một câu như thế.",
         "nguon": [
          "TTTB4"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Cái bàn đầu tiên trong phòng, chắc bạn tự đóng lấy. Thiếu thứ gì thì bạn làm ra thứ ấy, không ngồi đợi.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Tai bạn vừa nhỏ vừa tròn. Xe tuột xích giữa đường, bà đoán bạn ngồi xuống lắp lại luôn, chẳng gọi ai.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Bao lâu rồi bạn chưa để ai lo cho mình một việc gì? Tự lo được là quý, mà có người đỡ một tay thì cũng nhẹ.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bạn tự lo quen rồi. Hôm nào mệt, bạn cứ để người khác nấu cho mình một bữa.",
         "tuViet": true
        },
        "chon": {
         "chu": "Chà, tròn như quân cờ, bà nhìn mà muốn bày bàn cờ ra.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_dai": -0.3,
        "tai_to": -0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "tai/cao",
       "ten": "Tai cao",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri"
       ],
       "nhan": [
        "nhanh"
       ],
       "nhanRa": {
        "chu": "Chóp tai cao hơn đuôi mày.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà đẩy hai vành tai lên cao hơn đuôi lông mày.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "TQD"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Nằm cao, cái chóp vượt lên trên đuôi mày.",
         "tuViet": true
        },
        "xua": {
         "chu": "Tai cao thì người xưa bảo là nghe đâu nhớ đấy.",
         "nguon": [
          "TTTB2",
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Giỏi chữ nghĩa, lại nên việc sớm, các cụ khen tai cao cả hai điều.",
         "nguon": [
          "TTTB2",
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Bài hát mới, chắc bạn nghe hai lượt là thuộc. Chuyện ai vừa kể xong, bạn kể lại được ngay.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Chóp tai bạn cao hơn cả đuôi mày. Chuyện gì lọt vào đấy rồi, bà đoán bạn nhớ liền.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Chuyện nghe tuần trước, hôm nay bạn còn nhớ được mấy phần? Quên bớt cũng là thường, nghe nhiều thì phải rơi rớt chứ.",
         "tuViet": true
        },
        "dan": {
         "chu": "Nhớ nhanh cũng quên nhanh. Điều gì quý thì bạn chép vào sổ nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Tai cao quá mày cơ à, thế thì bà lỡ lời câu nào bạn nhớ câu ấy mất.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_cao": 0.9,
        "tai_to": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "tai/dai-gon",
       "ten": "Dái tai gọn",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "tri"
       ],
       "nhan": [
        "nhanh"
       ],
       "nhanRa": {
        "chu": "Dái tai nhỏ, hoặc liền luôn vào má.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Thu dái tai lại cho gọn.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Cái dái tai nhỏ, gọn như khuy áo, gần như liền vào má.",
         "tuViet": true
        },
        "xua": {
         "chu": "Nhìn cái dái tai ấy, bà nghĩ tới người ưa gọn nhẹ.",
         "tuViet": true
        },
        "canh": {
         "chu": "Đi đâu chắc bạn cũng chỉ xách một túi. Đang định rẽ trái mà muốn sang phải, bạn rẽ luôn.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Phần dái tai của bạn bé và gọn. Bà nghĩ tới người xách túi là đi, giữa đường đổi ý cũng chẳng sao.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đi cả ngày, tới chiều bạn có chỗ nào muốn về không? Có rồi thì quý, chưa có thì cứ thong thả.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bạn đi đâu thì đi, nhớ giữ một chỗ để chiều còn muốn về.",
         "tuViet": true
        },
        "chon": {
         "chu": "Thế này là gọn, bà khỏi phải đắp thêm đất.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng dái tai gọn thì bà nói thật, người xưa không khen. Chuyện sống gọn nhẹ là bà tự nghĩ ra đấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "tai_dai": -0.9
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      }
     ],
     "viSao": {
      "chu": "Nhiều người cứ để ý tai to hay tai nhỏ. Người xưa thì bảo to nhỏ không quan trọng, cốt là vành tai cho rõ, nên bà hay nhìn cái vành.",
      "nguon": [
       "TTTB1",
       "TTTB2"
      ],
      "mucTin": "khá chắc"
     }
    },
    {
     "id": "tran",
     "ten": "Trán",
     "goi": "trán",
     "tenSach": "Nam nhạc (Hành Sơn)",
     "luot": 2,
     "thuTu": 6,
     "gocXoay": [
      0,
      70
     ],
     "cauHoi": {
      "chu": "Vén tóc lên, trán bạn trông thế nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Vén hết tóc mái lên cho bà xem.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Đặt ngang mấy ngón tay từ chân tóc xuống đầu mày, ba ngón là vừa. Tóc mỗi năm một khác, nên cứ chọn dáng bạn quen nhất, hoặc bỏ qua.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Trán xong rồi. Mình xuống chỗ giữa hai đầu mày.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "tran/cao-rong",
       "ten": "Trán cao rộng",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Cao hơn ba ngón tay, hai bên rộng, nhìn thoáng.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nâng trán cao lên, mở rộng hai bên.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTB6",
        "TTTG5"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Cao hơn ba ngón tay, hai bên mở rộng, nhìn thoáng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Trán như thế, người xưa bảo là ham xem, ham đọc.",
         "nguon": [
          "TTTB1",
          "TTTB6",
          "TTTG5"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Việc công thì các cụ cho là hợp với trán này. Trán rộng mà mày thanh thì còn được gọi là tướng văn chương.",
         "nguon": [
          "TTTB1",
          "TTTB6",
          "TTTG5"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Sách hay bản đồ, thứ gì mở ra chắc bạn cũng ghé vào. Giấy tờ chung, ai đọc chưa ra thì cầm sang hỏi bạn.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Vầng trán bạn cao, hai bên rộng. Ai trải tấm bản đồ ra bàn, bà đoán bạn cúi xuống xem trước tiên.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Trong những điều bạn đọc được, gần đây có điều nào bạn đem ra làm thử chưa? Làm rồi thì hay, chưa làm thì nó vẫn còn đấy.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đọc nhiều rồi thì bạn chọn một điều nhỏ, làm luôn hôm nay nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Cao thế này, ngón tay bà vuốt mãi mới tới chân tóc.",
         "tuViet": true
        }
       },
       "hinh": {
        "dinh_tren": 0.8,
        "tran_rong": 0.6,
        "tran_tron": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Thái thanh thần giám. Lời do trang viết."
      },
      {
       "id": "tran/vuong",
       "ten": "Trán vuông",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Chân tóc gần như một đường ngang, hai góc trán rõ.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Vuốt chân tóc ngang ra, giữ hai góc trán cho rõ.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Chân tóc chạy ngang gần như một đường thẳng, hai góc hai bên rõ.",
         "tuViet": true
        },
        "xua": {
         "chu": "Trán vuông thì các cụ bảo là đỡ được việc cho người đứng đầu.",
         "nguon": [
          "TTTB1"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Cả nhóm có ai quên thì chắc bạn vẫn nhớ, mấy giờ đi, ai đón ai. Có bạn đứng cạnh, việc chạy êm.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Trán bạn vuông, hai góc rõ. Cả nhóm rủ nhau đi xa, bà đoán bạn cầm vé với nhắc giờ.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Cái góc tủ chẳng ai mở ra xem, bạn có xếp ngay ngắn không? Ngay hay lộn xộn thì đóng cửa tủ lại cũng chẳng ai hay.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tuần này có việc nào chẳng ai chấm điểm, bạn cứ làm qua loa một chút cũng được.",
         "tuViet": true
        },
        "chon": {
         "chu": "Trán vuông thế này, hẹn mấy giờ chắc bạn nhớ đúng giờ ấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "dinh_tren": 0.2,
        "tran_rong": 0.8,
        "tran_tron": -0.6
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "tran/tron",
       "ten": "Trán tròn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "hoa"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Quay nghiêng thấy trán cong đều ra trước, chân tóc cũng cong.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Đắp giữa trán tròn ra trước, uốn chân tóc cong theo.",
        "tuViet": true
       },
       "nguon": [
        "TTTB7"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Nhìn nghiêng thì cong đều ra trước, chân tóc cũng uốn cong theo.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa nhìn trán tròn thì bảo là thong thả, ai ngồi cạnh cũng thấy nhẹ người.",
         "nguon": [
          "TTTB7"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Trán đầy mà cong, các cụ coi là nét phúc dày.",
         "nguon": [
          "TTTB7"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Trời đổ mưa, chắc bạn đợi tạnh rồi mới về. Tới nhà ấm trà vẫn còn nóng, việc gì phải chạy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Trán bạn tròn, cong đều ra trước. Ngồi với bạn một lúc, chắc ai cũng thấy mình bớt vội.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có hôm nào bạn thong thả quá mà dính mưa ướt hết áo không? Áo ướt thì hong là khô, chẳng có gì lớn.",
         "tuViet": true
        },
        "dan": {
         "chu": "Thong thả thì cứ thong thả, trời nhiều mây bạn vẫn nên cầm theo áo mưa.",
         "tuViet": true
        },
        "chon": {
         "chu": "Tròn thế này, bà ngồi cạnh cũng thấy thong thả lây.",
         "tuViet": true
        }
       },
       "hinh": {
        "dinh_tren": 0.3,
        "tran_rong": 0.1,
        "tran_tron": 0.9
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "tran/gon",
       "ten": "Trán gọn",
       "tuyChon": false,
       "goc": "mot-phan",
       "chuDe": [
        "chi",
        "nep"
       ],
       "nhan": [
        "ben"
       ],
       "nhanRa": {
        "chu": "Bề cao vừa trong ba ngón tay, hai bên trán gọn lại.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Hạ chân tóc xuống một chút, thu hai bên trán lại.",
        "tuViet": true
       },
       "nguon": [
        "TTTG6",
        "TTTB1",
        "LT2"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Bề cao vừa trong ba ngón tay, hai bên thu gọn lại.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ các cụ bảo trán này thì không vội, mỗi năm lại chắc thêm một chút.",
         "nguon": [
          "TTTG6",
          "TTTB1",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Thêm vẻ mặt trong sáng nữa thì người xưa bảo, lúc đầu có chậm, về sau lại nên việc.",
         "nguon": [
          "TTTG6",
          "TTTB1",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Nghề gì học bằng tay, chắc bạn làm đi làm lại mà không sốt ruột. Tới lúc người ta hỏi thì tay bạn đã quen từ bao giờ.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Trán bạn gọn trong ba ngón tay. Bà đoán bạn học cái gì cũng phải làm tận tay, rồi mỗi ngày một vững.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Làm xong rồi, bạn có dừng lại mừng một chút không, hay bắt tay luôn vào việc khác? Đường nào thì việc vừa xong cũng là công của bạn.",
         "tuViet": true
        },
        "dan": {
         "chu": "Xong một việc thì bạn ăn mừng một chút, một bát chè cũng tính.",
         "tuViet": true
        },
        "chon": {
         "chu": "Gọn rồi, bà chỉ miết thêm một cái nữa là xong.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng trán gọn thì người xưa chỉ có một chỗ khen, chỗ khác thì không. Chuyện học bằng tay là bà nói thêm vào.",
         "nguon": [
          "TTTG6",
          "TTTB1",
          "LT2"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "dinh_tren": -0.8,
        "tran_rong": -0.3
       },
       "nhanNguon": "Sách chỉ có một phần ý này (Thái thanh thần giám), còn lại do trang viết."
      }
     ],
     "viSao": {
      "chu": "Trán ở trên cao nên người xưa ví với trời, gọi là ngọn núi phía nam. Khoảng giữa trán là chỗ các cụ nói chuyện việc công.",
      "nguon": [
       "TTTB2",
       "TTTB6",
       "LT2",
       "TTTB1"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "an-duong",
     "ten": "Khoảng giữa hai mày",
     "goi": "khoảng giữa hai mày",
     "tenSach": "Ấn đường, cung Mệnh",
     "luot": 2,
     "thuTu": 7,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Khoảng giữa hai đầu mày của bạn rộng hay hẹp?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Chỗ này nhỏ thôi, bạn ghé sát gương một chút.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "So khoảng ấy với bề ngang một con mắt. Tính dáng mày tự nhiên, lúc chưa tỉa.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Rồi. Giờ tới hai gò má.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "an-duong/rong",
       "ten": "Giữa mày thoáng",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "hoa",
        "long"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Rộng bằng bề ngang một con mắt, hoặc hơn.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Tách hai đầu mày ra một chút.",
        "tuViet": true
       },
       "nguon": [
        "RL1"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Rộng bằng cả một con mắt, có khi còn hơn.",
         "tuViet": true
        },
        "xua": {
         "chu": "Chỗ này mà thoáng, người xưa bảo là giận ai cũng chẳng được lâu.",
         "nguon": [
          "RL1"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Thêm đôi mày dài nữa thì các cụ khen là lòng dạ yên ổn, bằng phẳng.",
         "nguon": [
          "RL1"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Chiều cãi nhau một trận, chắc tối bạn đã gọi sang hỏi ăn cơm chưa.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Giữa hai mày bạn thoáng, đặt vừa cả một con mắt. Có giận ai, bà đoán bạn ngủ một giấc là nguôi.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có chuyện nào cứ lặp lại mà lần nào bạn cũng cho qua không? Chuyện nhỏ thì ai mà chẳng có lúc như thế.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bỏ qua được là hay. Còn chuyện nào đã lặp ba lần thì bạn nên nói một lần.",
         "tuViet": true
        },
        "chon": {
         "chu": "Thoáng thế này, hai đầu mày chẳng đụng nhau bao giờ.",
         "tuViet": true
        }
       },
       "hinh": {
        "may_cach": 0.9
       },
       "nhanNguon": "Ý lấy từ Nhân luân đại thống phú. Lời do trang viết."
      },
      {
       "id": "an-duong/gan",
       "ten": "Hai mày gần nhau",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "chi"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Hẹp hơn bề ngang một con mắt.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Đưa hai đầu mày lại gần nhau.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Hẹp hơn một con mắt, hai đầu mày chụm lại như lúc xâu kim.",
         "tuViet": true
        },
        "xua": {
         "chu": "Thấy hai đầu mày gần nhau, bà nghĩ tới người hễ ngồi vào việc là quên cả giờ giấc.",
         "tuViet": true
        },
        "canh": {
         "chu": "Cơm chín từ lâu, chắc phải gọi tới lần thứ ba bạn mới nghe thấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Hai đầu mày bạn gần nhau, trông như đang chăm chú việc gì. Bà nghĩ tới lúc bạn mải làm, cơm nguội cũng chẳng hay.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đang làm dở, bạn có nhớ ngẩng lên cho mắt nghỉ không? Quên cũng là thường, lúc mải làm thì ai nhớ tới mắt.",
         "tuViet": true
        },
        "dan": {
         "chu": "Làm được một lúc thì bạn ngẩng lên nhìn ra cửa, nghỉ mắt rồi làm tiếp.",
         "tuViet": true
        },
        "chon": {
         "chu": "Hai đầu mày gần chạm nhau rồi, bà nhẹ tay thôi.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng hai mày gần nhau thì người xưa không khen. Bà nhìn giống người đang xâu kim nên mới nghĩ ra câu ấy thôi.",
         "tuViet": true
        }
       },
       "hinh": {
        "may_cach": -0.9
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      }
     ],
     "viSao": {
      "chu": "Khoảng giữa hai mày bé tí mà có tên riêng, các cụ gọi là Ấn đường. Cung Mệnh đặt ngay ở đó, nên bà không bỏ qua được.",
      "nguon": [
       "TTTB1",
       "LT2",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "go-ma",
     "ten": "Gò má",
     "goi": "gò má",
     "tenSach": "Đông nhạc và Tây nhạc",
     "luot": 2,
     "thuTu": 8,
     "gocXoay": [
      0,
      40
     ],
     "cauHoi": {
      "chu": "Gò má bạn hiện lên thế nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Đứng chỗ ánh sáng chiếu nghiêng, và khoan cười.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Cười thì má nhô lên, nên để mặt nghỉ đã. Rồi lấy đầu ngón tay sờ nhẹ phía dưới khóe mắt ngoài.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Hai gò má xong rồi. Mình xuống cằm.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "go-ma/cao",
       "ten": "Gò má cao đầy",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi",
        "long"
       ],
       "nhan": [
        "quyet"
       ],
       "nhanRa": {
        "chu": "Nhô rõ, lấy ngón tay sờ thấy tròn và đầy.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà đắp hai gò má cao lên, xoa cho tròn.",
        "tuViet": true
       },
       "nguon": [
        "TQD",
        "TTTB1",
        "LT3"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Nó nổi lên rõ, lấy ngón tay sờ vào thấy tròn và đầy.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ bảo nét này là biết cầm việc chung, chia phần đâu ra đấy nên chẳng ai tị ai.",
         "nguon": [
          "TQD",
          "TTTB1",
          "LT3"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Làm việc có uy mà vẫn công bằng, đấy là chỗ người xưa quý ở gò má cao đầy.",
         "nguon": [
          "TQD",
          "TTTB1",
          "LT3"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Chắc bạn chia bánh thì không đứa nào khóc. Xóm có việc chung, người ta cũng hay gọi bạn ra cầm.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Hai gò má bạn cao, tròn đầy. Mấy nhà góp tiền sửa cái ngõ, chắc bạn nói rõ từ đầu nhà nào góp bao nhiêu, nhà nào lo việc gì.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lúc cầm việc chung, bạn có hay làm luôn cả phần của người khác không? Làm thay thì nhanh thật, có điều người ta quen rồi lại quên phụ.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lần sau cầm việc chung, bạn giao hẳn cho người ta một phần, để họ tự làm lấy.",
         "tuViet": true
        },
        "chon": {
         "chu": "Gò má này mà đi chia quà thì chắc cả đám ngồi im chờ tới lượt.",
         "tuViet": true
        }
       },
       "hinh": {
        "go_ma_cao": 0.9,
        "go_ma_rong": 0.1
       },
       "nhanNguon": "Ý lấy từ Thần tướng thiết quan đao, Thần tướng toàn biên và Liễu Trang tướng pháp. Lời do trang viết."
      },
      {
       "id": "go-ma/rong",
       "ten": "Gò má rộng",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "chi"
       ],
       "nhan": [
        "ben"
       ],
       "nhanRa": {
        "chu": "Chỗ rộng nhất của mặt nằm ở gò má, kéo ra gần mang tai.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nới hai gò má rộng ra phía tai.",
        "tuViet": true
       },
       "nguon": [
        "TTTB8",
        "RL1",
        "TQD"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Chỗ rộng nhất của khuôn mặt nằm ngay đây, kéo ra gần tới mang tai.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa nhìn nét này thì bảo là bền sức, đã gánh thì gánh tới cuối đường.",
         "nguon": [
          "TTTB8",
          "RL1",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Bên khen thì các cụ gọi là phúc trọn, việc công cũng gánh được.",
         "nguon": [
          "TTTB8",
          "RL1",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Đoạn cuối đường, người ta đặt gánh xuống gần hết rồi. Bà đoán bạn vẫn còn đi, mang tới nơi mới chịu thôi.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Gò má bạn rộng, kéo ra gần tới tai. Dọn nhà cả ngày, người khác ngồi nghỉ rồi, chắc bạn vẫn bê nốt mấy thùng cuối.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Mệt rồi mà việc chưa xong, bạn có chịu đặt xuống không? Cái gánh thì vẫn nằm đó chờ, nghỉ một lúc nó cũng chẳng chạy đi đâu.",
         "tuViet": true
        },
        "dan": {
         "chu": "Gánh lâu thì phải đổi vai. Hôm nào thấy mệt, bạn cứ đặt xuống một lúc đã.",
         "tuViet": true
        },
        "chon": {
         "chu": "Rộng thế này, bà nhìn là nhớ tới mấy người gánh hàng đi đường xa.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng gò má rộng thì người xưa nói không giống nhau, hai chỗ khen, một chỗ không khen. Bà theo hai chỗ khen.",
         "nguon": [
          "TTTB8",
          "RL1",
          "TQD"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "go_ma_cao": 0.1,
        "go_ma_rong": 0.6
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên và Nhân luân đại thống phú."
      },
      {
       "id": "go-ma/thoai",
       "ten": "Gò má thoải",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "hoa"
       ],
       "nhan": [
        "mem"
       ],
       "nhanRa": {
        "chu": "Đường má chảy êm từ mắt xuống hàm, gò má hòa vào khuôn mặt.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà xoa hai gò má thoai thoải xuống cho êm.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Từ mắt xuống hàm chảy một đường êm, hòa luôn vào khuôn mặt.",
         "tuViet": true
        },
        "xua": {
         "chu": "Nhìn đường má xuôi như bờ đê, bà nghĩ tới người đi với ai cũng bước được cùng nhịp.",
         "tuViet": true
        },
        "canh": {
         "chu": "Đi với cụ già thì chắc bạn bước chậm lại. Đi với đứa nhỏ thì bạn cũng lon ton theo nó được.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Gò má bạn thoải, xuôi xuống êm lắm. Bà đoán ai đi cạnh bạn cũng thấy vừa chân, khỏi phải chạy theo mà cũng khỏi đứng chờ.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đi chung với nhau, đã khi nào bạn bảo người ta chậm lại chờ mình chưa? Đường thì dài, mỗi người theo nhịp nhau một đoạn là vừa.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bạn theo nhịp người ta nhiều rồi, hôm nào cứ để họ theo nhịp mình xem sao.",
         "tuViet": true
        },
        "chon": {
         "chu": "Nét êm thế này, ai rủ đi đâu chắc bạn cũng theo kịp.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng nét gò má thoải thì người xưa không khen. Lời bà nói về nét này là bà nhìn rồi tự nghĩ ra thôi.",
         "tuViet": true
        }
       },
       "hinh": {
        "go_ma_cao": -0.8,
        "go_ma_rong": -0.1
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      }
     ],
     "viSao": {
      "chu": "Hai gò má là hai ngọn núi, một ngọn phía đông, một ngọn phía tây. Người xưa nhìn vào đây để nói chuyện cầm quyền, với cả sức gánh việc.",
      "nguon": [
       "TTTB6",
       "LT2",
       "TTTB1",
       "TQD"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "cam",
     "ten": "Cằm và hàm",
     "goi": "cằm",
     "tenSach": "Bắc nhạc (Hằng Sơn), Địa các",
     "luot": 2,
     "thuTu": 9,
     "gocXoay": [
      0,
      70
     ],
     "cauHoi": {
      "chu": "Cằm bạn gần với dáng nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Bạn khép miệng tự nhiên thôi, đừng cắn chặt răng.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Lần ngón tay theo viền hàm xuống cằm, xem tròn, có góc hay thon lại. Muốn thấy cằm có đưa ra không thì quay nghiêng.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Cằm xong rồi. Bạn lùi lại một bước, mình nhìn cả khuôn mặt.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "cam/tron",
       "ten": "Cằm tròn đầy",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "nep"
       ],
       "nhan": [
        "cho"
       ],
       "nhanRa": {
        "chu": "Viền cằm cong đều, không thấy góc.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà nặn cái cằm cho tròn, cho đầy.",
        "tuViet": true
       },
       "nguon": [
        "TTTB3",
        "LT2",
        "TQD"
       ],
       "mucTin": "chắc",
       "loi": {
        "thay": {
         "chu": "Viền cong đều một vòng, tìm mãi không thấy góc nào.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ nhìn nét này thì bảo là đã quen ai thì giữ được lâu.",
         "nguon": [
          "TTTB3",
          "LT2",
          "TQD"
         ],
         "mucTin": "chắc"
        },
        "khen": {
         "chu": "Nhà cửa ruộng vườn tươi tốt, lại nhiều người theo giúp, người xưa khen cằm tròn nghe ấm lắm.",
         "nguon": [
          "TTTB3",
          "LT2",
          "TQD"
         ],
         "mucTin": "chắc"
        },
        "canh": {
         "chu": "Người chơi với bạn năm cũ, chắc năm nay vẫn còn. Mâm cơm nhà bạn thì hay dư một đôi đũa, phòng có ai ghé.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Cằm bạn tròn đầy, không có góc. Khách tới đúng bữa, bà đoán bạn kéo ghế mời ngồi trước khi người ta kịp ngại.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Tới bữa, bạn ngồi xuống ăn luôn hay còn đứng lo cho đủ cả mâm đã? Đằng nào thì mâm cơm có cả bạn ngồi vào mới là đủ.",
         "tuViet": true
        },
        "dan": {
         "chu": "Bữa tới, mọi người ngồi vào mâm rồi thì bạn cũng ngồi xuống luôn, đừng đứng múc mãi.",
         "tuViet": true
        },
        "chon": {
         "chu": "Tròn thế này, bà nghĩ ngay tới cái mâm cơm đông người.",
         "tuViet": true
        }
       },
       "hinh": {
        "cam_rong": 0.5,
        "cam_goc": -0.3
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Liễu Trang tướng pháp. Lời do trang viết."
      },
      {
       "id": "cam/vuong",
       "ten": "Cằm vuông",
       "tuyChon": false,
       "goc": "mot-phan",
       "chuDe": [
        "nep",
        "chi"
       ],
       "nhan": [
        "giu",
        "ben"
       ],
       "nhanRa": {
        "chu": "Quai hàm thấy rõ góc, đáy cằm bằng.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà sửa hai góc hàm cho rõ, đáy cằm cho bằng.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "TTTG5"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Quai hàm thấy rõ góc, còn đáy thì bằng như đặt xuống bàn được.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa bảo nét này là hay lo xa, lúc dư thì nhớ để phần.",
         "nguon": [
          "TTTB2",
          "TTTG5"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Các cụ khen cằm vuông thì khen rộng tay lắm, nào là ruộng muôn khoảnh, nào là có của để dành.",
         "nguon": [
          "TTTB2",
          "TTTG5"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Mùa được thì chắc bạn cất bớt thóc, nên mùa mất vẫn có cơm. Việc đang khó, người ta về rồi, bạn còn ở lại làm tiếp.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Cằm bạn vuông, góc nào ra góc ấy. Trời còn đang nắng mà chắc trong túi bạn đã có sẵn cái áo mưa.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Hai người hai ý, bạn có hay nhường trước không? Ai cũng có lúc cứng, như ruộng có chỗ đất khô, tưới ít nước vào là lại cấy được.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nay có chuyện gì nho nhỏ, bạn thử nhường người ta một lần xem sao.",
         "tuViet": true
        },
        "chon": {
         "chu": "Sửa tới góc hàm này, bà đoán trong bếp nhà bạn có hũ gạo để phần.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng cằm vuông thì người xưa chỉ nói chuyện biết để phần. Còn bảo bạn gặp khó không bỏ việc là bà nghĩ thêm đấy.",
         "nguon": [
          "TTTB2",
          "TTTG5"
         ],
         "mucTin": "khá chắc"
        }
       },
       "hinh": {
        "cam_rong": 0.3,
        "cam_goc": 0.7
       },
       "nhanNguon": "Sách chỉ có một phần ý này (Thần tướng toàn biên và Thái thanh thần giám), còn lại do trang viết."
      },
      {
       "id": "cam/thon",
       "ten": "Cằm thon",
       "tuyChon": false,
       "goc": "trang",
       "chuDe": [
        "tri"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Hai bên hàm thu dần về cằm, như nét bút thanh.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà nặn hai bên hàm cho thon dần về phía cằm.",
        "tuViet": true
       },
       "loi": {
        "thay": {
         "chu": "Hai bên hàm thu dần lại, như nét bút lúc sắp nhấc lên.",
         "tuViet": true
        },
        "xua": {
         "chu": "Bà nhìn thì nghĩ tới người hay để ý từng chút một, chỗ nào lệch là thấy.",
         "tuViet": true
        },
        "canh": {
         "chu": "Cái khuy áo cài lệch, bông hoa héo trong bình, chắc bạn nhìn ra trước mọi người.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Cằm bạn thon, đi một đường gọn xuống dưới. Rổ rau người ta nhặt xong rồi, bà đoán bạn vẫn nhìn ra một lá sâu.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Nhà có một góc bừa, bạn ngồi yên được không, hay phải đứng dậy dọn đã? Góc bừa thì nhà nào cũng có, thế mới ra nhà có người ở.",
         "tuViet": true
        },
        "dan": {
         "chu": "Hôm nay bạn thử để yên một góc bừa, xem có sao không nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Làm tới đây bà cũng phải nhẹ tay, lệch một chút là bạn thấy ngay.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng cằm thon thì người xưa không khen. Chuyện hay để ý từng chút là bà nhìn mà tự nghĩ ra.",
         "tuViet": true
        }
       },
       "hinh": {
        "cam_rong": -0.3,
        "cam_nhon": 0.45
       },
       "nhanNguon": "Lời này do trang tự viết, không lấy từ sách."
      },
      {
       "id": "cam/dua",
       "ten": "Cằm đưa ra",
       "tuyChon": true,
       "goc": "sach",
       "chuDe": [
        "chi"
       ],
       "nhan": [
        "ben"
       ],
       "nhanRa": {
        "chu": "Quay nghiêng thấy cằm hướng nhẹ ra trước.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà đẩy cái cằm ra trước một chút.",
        "tuViet": true
       },
       "nguon": [
        "TQD"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Bạn quay nghiêng thì mới thấy rõ, nó hơi hướng ra phía trước một chút.",
         "tuViet": true
        },
        "xua": {
         "chu": "Ngày xưa các cụ coi đây là nét biết đợi, chịu làm lâu rồi mới thấy quả.",
         "nguon": [
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Người xưa còn gọi cằm này là nét có phúc lớn, mà phúc ấy tới về sau.",
         "nguon": [
          "TQD"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Chắc bạn trồng được cây lâu năm. Mấy mùa đầu chỉ có lá, người ta sốt ruột nhổ đi, bạn thì vẫn tưới.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Nhìn nghiêng thì cằm bạn đưa ra một chút. Học món gì khó, người ta bỏ giữa chừng, bà đoán bạn vẫn tập đều mỗi ngày.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Trong lúc đợi quả chín, bạn có nhớ ngắm hoa không? Hoa nở có mấy hôm thôi, ngắm một lúc thì quả cũng chẳng chín chậm hơn.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đợi quả lớn thì cứ đợi, mà hôm nay có hoa nở thì bạn dừng lại ngắm một lúc.",
         "tuViet": true
        },
        "chon": {
         "chu": "Nhích ra có một tí mà trông như đang đứng đợi ai ở đầu ngõ.",
         "tuViet": true
        }
       },
       "hinh": {
        "cam_dua": 0.9
       },
       "nhanNguon": "Ý lấy từ Thần tướng thiết quan đao. Lời do trang viết."
      }
     ],
     "viSao": {
      "chu": "Cằm nằm dưới cùng nên các cụ ví với đất, gọi là ngọn núi phía bắc. Chuyện ai theo giúp mình, người xưa cũng xem ở đây.",
      "nguon": [
       "TTTB2",
       "TTTB6",
       "LT2",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "dang-mat",
     "ten": "Dáng khuôn mặt",
     "goi": "dáng mặt",
     "tenSach": "Năm hình: kim, mộc, thủy, hỏa, thổ",
     "luot": 2,
     "thuTu": 10,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Nhìn cả khuôn mặt, đường viền giống hình nào?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Bạn lùi ra một bước, vén tóc lên, chỉ nhìn đường viền khuôn mặt thôi.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "So bề ngang ở trán, gò má và hàm. Rồi so bề dọc với bề ngang. Bà chỉ xét đường viền, không xét chuyện cân nặng.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Còn một chỗ cuối. Bạn kiếm giúp bà một cây bút.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "dang-mat/kim",
       "ten": "Mặt vuông",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep",
        "long"
       ],
       "nhan": [
        "giu",
        "quyet"
       ],
       "nhanRa": {
        "chu": "Trán, gò má, hàm rộng gần bằng nhau, hàm có góc.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nắn khuôn mặt vuông ra, giữ hai góc hàm.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTG4",
        "LT3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Trán, gò má với hàm rộng gần bằng nhau, hai góc hàm thấy rõ.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa xếp mặt vuông vào hình Kim, bảo là sống có khuôn phép, nói một lời thì giữ.",
         "nguon": [
          "TTTB1",
          "TTTG4",
          "LT3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Ngồi lâu vẫn vững, lại trọng điều nghĩa. Các cụ còn khen mặt vuông là người ngay thật, nhiều lòng trung.",
         "nguon": [
          "TTTB1",
          "TTTG4",
          "LT3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Hẹn bảy giờ thì bảy giờ chắc bạn đã đứng ở cổng rồi. Lời đã nói ra thì bạn cũng ít khi đổi.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khuôn mặt bạn vuông, nhìn thấy góc rõ ràng. Đã hứa cuối tuần sang giúp ai thì bà đoán sáng sớm bạn đã có mặt.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lịch định sẵn rồi mà có người rủ đi chơi, bạn có bỏ lịch một hôm được không? Lịch là mình đặt ra, nên mình xê dịch một tí cũng chẳng sao.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tuần này bạn thử làm trái lịch một hôm, cho nhẹ người.",
         "tuViet": true
        },
        "chon": {
         "chu": "Khuôn này thì bà đoán đồng hồ nhà bạn ít khi chạy sai.",
         "tuViet": true
        }
       },
       "hinh": {
        "dang_dai": -0.1,
        "dang_ham": 0.6,
        "tran_rong": 0.5,
        "cam_goc": 0.5,
        "cam_rong": 0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Liễu Trang tướng pháp. Lời do trang viết."
      },
      {
       "id": "dang-mat/moc",
       "ten": "Mặt dài",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "long",
        "hoa"
       ],
       "nhan": [
        "ben"
       ],
       "nhanRa": {
        "chu": "Bề dọc dài hơn bề ngang thấy rõ, hai bên khá thẳng.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo khuôn mặt dài ra, giữ hai bên thẳng.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTG4"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Bề dọc dài hơn bề ngang thấy rõ, hai bên đi xuống khá thẳng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Các cụ ví mặt dài với cái cây, gọi là hình Mộc, tính thì ôn hòa, lớn lên từ từ.",
         "nguon": [
          "TTTB1",
          "TTTG4"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Đi đường lâu mà dáng vẫn thanh, lòng thì hợp với chữ nhân, người xưa khen hình Mộc như thế.",
         "nguon": [
          "TTTB1",
          "TTTG4"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Cây trong vườn thì chẳng ai để ý lúc nó cao lên. Bạn chắc cũng thế, ngoảnh lại đã có người ngồi dưới bóng rồi.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khuôn mặt bạn dài, hai bên thẳng xuống. Nắng gắt thì người ta tìm bóng cây, lúc mệt bà đoán họ tìm tới bạn.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Tới lúc chia phần, bạn có nói ra phần mình muốn không, hay bảo sao cũng được? Người ta hỏi là hỏi thật, nói ra thì họ càng dễ chia.",
         "tuViet": true
        },
        "dan": {
         "chu": "Cây cũng cần nắng, nên lần tới có phần của mình thì bạn cứ nhận lấy, đừng ngại.",
         "tuViet": true
        },
        "chon": {
         "chu": "Kéo dài ra thế này, bà lại nhớ cái cây cho bóng mát ngoài ngõ.",
         "tuViet": true
        }
       },
       "hinh": {
        "dang_dai": 0.8
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "dang-mat/thuy",
       "ten": "Mặt tròn",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri",
        "hoa"
       ],
       "nhan": [
        "nhanh",
        "mem"
       ],
       "nhanRa": {
        "chu": "Bề dọc gần bằng bề ngang, viền cong đều, không thấy góc.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà xoa cho khuôn mặt tròn lại.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTG4"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Bề dọc với bề ngang gần bằng nhau, viền cong đều một vòng.",
         "tuViet": true
        },
        "xua": {
         "chu": "Ngày xưa người ta ví mặt tròn với nước, gọi là hình Thủy, gặp cảnh nào thì xoay theo cảnh ấy.",
         "nguon": [
          "TTTB1",
          "TTTG4"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Cử chỉ khoan hòa, đi lâu vẫn nhẹ, cái đầu xoay cũng nhanh. Các cụ cho hình Thủy đi với chữ trí.",
         "nguon": [
          "TTTB1",
          "TTTG4"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Chỗ lạ chắc bạn chỉ ngồi một lúc là quen, như nước rót vào chén nào thì theo chén ấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khuôn mặt bạn tròn, viền cong đều. Hẹn đi chơi mà trời đổ mưa, bà đoán bạn nghĩ ra ngay chỗ khác để đi.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Đi ăn với cả nhóm, bạn có nói mình thèm món gì không, hay ai chọn gì cũng theo? Lâu lâu có người chịu chọn thì cả bàn lại đỡ phải nghĩ.",
         "tuViet": true
        },
        "dan": {
         "chu": "Nước thì chảy theo bờ, có điều hôm nay bạn thử tự chọn bờ cho mình một lần.",
         "tuViet": true
        },
        "chon": {
         "chu": "Trông như giọt nước đọng trên lá sen ấy.",
         "tuViet": true
        }
       },
       "hinh": {
        "dang_dai": -0.6,
        "dang_day": 0.5,
        "cam_rong": 0.4,
        "cam_goc": -0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "dang-mat/hoa",
       "ten": "Mặt hình ngọn lửa",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "loi",
        "tri"
       ],
       "nhan": [
        "noi"
       ],
       "nhanRa": {
        "chu": "Trán thon, hàm rộng hơn trán, nhìn như ngọn lửa.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Thu trán lại, nới hàm ra, như ngọn lửa.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTB2",
        "TTTG4",
        "LT2"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Trên trán thì thon, xuống tới hàm lại rộng ra, nhìn như ngọn lửa.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa gọi khuôn mặt này là hình Hỏa, ví với bếp lửa, có mặt ở đâu thì ở đó vui.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTG4",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Ngọn lửa thì quý ở chỗ sáng. Các cụ cho hình Hỏa đi với chữ lễ là vậy.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTG4",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Bạn bước vào là gian nhà như vừa bật đèn. Nhiệt vậy mà chắc bạn vẫn nhớ chào đủ người trên người dưới.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khuôn mặt bạn trên thon dưới rộng, như ngọn lửa. Cả bàn đang ngồi im, bà đoán bạn nói một câu là có tiếng cười.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Buổi sáng làm hăng thế, tới chiều bạn còn sức không? Củi thì có chừng ấy, đốt từ từ là ấm được cả ngày.",
         "tuViet": true
        },
        "dan": {
         "chu": "Lửa to thì mau hết củi, nên sáng mai bạn bớt lại một ít sức cho buổi chiều.",
         "tuViet": true
        },
        "chon": {
         "chu": "Nặn xong mà bà thấy như trong bếp vừa nhóm lửa.",
         "tuViet": true
        }
       },
       "hinh": {
        "dang_dai": 0.1,
        "dang_ham": 0.6,
        "tran_rong": -0.8,
        "cam_rong": 0.2
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      },
      {
       "id": "dang-mat/tho",
       "ten": "Mặt vững chãi",
       "tuyChon": true,
       "goc": "sach",
       "chuDe": [
        "long",
        "hoa"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Trán, gò má, hàm đều rộng, đường viền tròn trịa, không thấy góc hàm.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Nới đều trán, má, hàm, rồi vuốt cho hết góc.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTB2",
        "TTTG4",
        "LT2"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Trán, gò má, hàm chỗ nào cũng rộng, mà viền vẫn tròn, sờ không thấy góc hàm.",
         "tuViet": true
        },
        "xua": {
         "chu": "Khuôn mặt này các cụ gọi là hình Thổ, ví với đất, gửi gì thì giữ nguyên thứ ấy.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTG4",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Tính đôn hậu, ở đâu lâu cũng yên. Người xưa cho hình Thổ đi với chữ tín.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTG4",
          "LT2"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Gửi bạn giữ hộ cái gì, chắc mười năm sau quay lại vẫn còn. Ai mệt cũng muốn ngồi cạnh bạn một lúc.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Khuôn mặt bạn rộng đều, nhìn vững. Cả nhà đang cuống lên tìm chìa khóa, bà đoán có bạn ngồi đó là ai cũng bớt cuống.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có chỗ nào bạn định đi từ lâu mà vẫn chưa đi không? Ở nhà thì yên thật, nhưng ngồi mãi một chỗ cũng chồn chân.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tháng này bạn thử đi một chỗ chưa tới bao giờ, gần thôi cũng được.",
         "tuViet": true
        },
        "chon": {
         "chu": "Vững thế này, bà đặt tay lên mà cũng thấy yên.",
         "tuViet": true
        }
       },
       "hinh": {
        "dang_dai": -0.2,
        "dang_ham": 0.3,
        "tran_rong": 0.2,
        "dang_day": 1,
        "cam_rong": 0.5
       },
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên. Lời do trang viết."
      }
     ],
     "viSao": {
      "chu": "Người xưa chia người ta ra năm hình là kim, mộc, thủy, hỏa, thổ, mà nhìn là nhìn cả thân mình. Bà ngồi đây thì chỉ mượn cái đường viền khuôn mặt thôi.",
      "nguon": [
       "TTTB2",
       "TTTB1",
       "TTTG4"
      ],
      "mucTin": "chắc"
     }
    },
    {
     "id": "tam-dinh",
     "ten": "Ba phần của mặt",
     "goi": "ba phần của mặt",
     "tenSach": "Tam đình",
     "luot": 2,
     "thuTu": 11,
     "gocXoay": [
      0
     ],
     "cauHoi": {
      "chu": "Trong ba phần của khuôn mặt, phần nào dài nhất?",
      "tuViet": true
     },
     "loiDan": {
      "chu": "Cầm cây bút, mình đo ba đoạn.",
      "tuViet": true
     },
     "cachSoi": {
      "chu": "Đo từ chân tóc tới đầu mày, từ đầu mày tới dưới mũi, rồi từ dưới mũi tới cằm. Lệch nhau chút ít thì cứ chọn ba phần đều nhau.",
      "tuViet": true
     },
     "noiTiep": {
      "chu": "Hết sáu chỗ rồi. Bà nặn một khuôn mới cho đủ.",
      "tuViet": true
     },
     "dang": [
      {
       "id": "tam-dinh/deu",
       "ten": "Ba phần đều nhau",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep",
        "hoa"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Ba phần đo ra gần bằng nhau.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Bà giữ nguyên dáng gốc. Mấy vạch kẻ trên mặt cho bạn thấy ba phần bằng nhau.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "LT3"
       ],
       "mucTin": "khá chắc",
       "loi": {
        "thay": {
         "chu": "Đo ra gần bằng nhau, chẳng phần nào hơn phần nào.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa thấy ba phần đều thì bảo nếp sống cũng đều, thứ nào cũng có phần.",
         "nguon": [
          "TTTB1",
          "LT3"
         ],
         "mucTin": "khá chắc"
        },
        "khen": {
         "chu": "Ba phần cân nhau thì các cụ còn bảo là cả đời đủ ăn đủ mặc.",
         "nguon": [
          "TTTB1",
          "LT3"
         ],
         "mucTin": "khá chắc"
        },
        "canh": {
         "chu": "Bếp nhà bạn chắc không bữa nào thừa mứa, cũng không bữa nào thiếu. Làm xong thì chơi, chơi xong thì ngủ, giờ nào việc ấy.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Ba phần trên mặt bạn dài gần bằng nhau. Bà đoán ngày nghỉ bạn cũng dậy đúng giờ, ăn đúng bữa.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lần gần nhất bạn thử một việc chưa làm bao giờ là hồi nào? Lâu rồi hay mới đây cũng được, thử xong lại về nếp cũ, chẳng mất gì.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đều đặn mãi rồi, tuần này bạn thử một việc mới cho vui.",
         "tuViet": true
        },
        "chon": {
         "chu": "Dáng này bà khỏi phải kéo chỗ nào, tay bà được nghỉ một lúc.",
         "tuViet": true
        }
       },
       "hinh": {},
       "nhanNguon": "Ý lấy từ Thần tướng toàn biên và Liễu Trang tướng pháp. Lời do trang viết."
      },
      {
       "id": "tam-dinh/tren",
       "ten": "Phần trên dài",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "tri"
       ],
       "nhan": [],
       "nhanRa": {
        "chu": "Phần từ chân tóc tới đầu mày dài nhất.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo dài phần trên, từ mày lên chân tóc.",
        "tuViet": true
       },
       "nguon": [
        "TTTB2",
        "TTTB3",
        "TTTB6",
        "TTTG6",
        "LT3",
        "TTTB1"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Quãng từ chân tóc xuống đầu mày là dài nhất.",
         "tuViet": true
        },
        "xua": {
         "chu": "Người xưa bảo nét này là hay nghĩ, xong chuyện này lại nghĩ sang chuyện khác.",
         "nguon": [
          "TTTB2",
          "TTTB3",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB1"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Các cụ khen nét này là tốt lành, người thì bảo lúc nhỏ, người lại bảo lúc về già. Bà thì nghĩ, biết việc sớm nên về sau làm gì cũng thuận tay.",
         "nguon": [
          "TTTB2",
          "TTTB3",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB1"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Chắc bạn phụ việc nhà xong rồi mới mở sách. Tới lúc tắt đèn đi nằm, cái đầu vẫn còn nghĩ thêm một lúc.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Phần trên khuôn mặt bạn dài hơn cả. Có chuyện gì, bà đoán bạn nghĩ đi nghĩ lại mấy lượt rồi mới nói.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Tối nằm xuống rồi, cái đầu bạn có chịu nghỉ không, hay còn tính chuyện ngày mai? Chuyện ngày mai thì đêm nay có tính cũng chưa làm được.",
         "tuViet": true
        },
        "dan": {
         "chu": "Tối nay bạn để điện thoại ngoài phòng ngủ, cho cái đầu được nghỉ.",
         "tuViet": true
        },
        "chon": {
         "chu": "Kéo lên tới đây, bà đoán bạn đang nghĩ xem bà sắp nói gì.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng phần trên dài thì phần lớn các cụ khen, có một chỗ lại bảo tuổi trẻ bận rộn. Bà nghe cả hai bên.",
         "nguon": [
          "TTTB2",
          "TTTB3",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB1"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "dinh_tren": 0.8,
        "dinh_giua": -0.2,
        "dinh_duoi": -0.2
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      },
      {
       "id": "tam-dinh/giua",
       "ten": "Phần giữa dài",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "nep",
        "chi"
       ],
       "nhan": [
        "nhanh"
       ],
       "nhanRa": {
        "chu": "Phần từ đầu mày tới dưới mũi dài nhất.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo dài phần giữa, từ mày xuống chân mũi.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTB2",
        "TTTB6",
        "TTTG6",
        "LT3",
        "TTTB3"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Từ đầu mày xuống tới dưới mũi, quãng này dài hơn hai phần kia.",
         "tuViet": true
        },
        "xua": {
         "chu": "Phần giữa mà dài, người xưa bảo là việc tới tay thì chạy, ít khi để nằm đó.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Phần lớn các cụ khen nét này là có lộc, được gần người trên. Bà nghe thì đoán tuổi đi làm là quãng của bạn đấy.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Có người gọi một tiếng, chắc bạn đứng dậy làm luôn. Thế là lần sau có việc, người ta lại gọi đúng bạn.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Trên mặt bạn, quãng từ mày xuống mũi là dài nhất. Việc giao buổi sáng, bà đoán tới trưa bạn đã làm gần xong.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Lúc việc đang trôi, bạn có quên cả giờ về nhà không? Việc thì chẳng bao giờ hết, mà một tối ngồi ở nhà cũng có cái vui của nó.",
         "tuViet": true
        },
        "dan": {
         "chu": "Đang đà thì cứ đi, có điều mỗi tuần bạn giữ lấy một tối chỉ để ở nhà.",
         "tuViet": true
        },
        "chon": {
         "chu": "Kéo tới đây mà bà tưởng bạn sắp đứng dậy chạy việc luôn.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng phần giữa dài thì phần lớn các cụ khen, có một chỗ nói khác. Bà theo bên khen.",
         "nguon": [
          "TTTB1",
          "TTTB2",
          "TTTB6",
          "TTTG6",
          "LT3",
          "TTTB3"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "dinh_tren": -0.2,
        "dinh_giua": 0.8,
        "dinh_duoi": -0.2
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên, Thái thanh thần giám và Liễu Trang tướng pháp."
      },
      {
       "id": "tam-dinh/duoi",
       "ten": "Phần dưới dài",
       "tuyChon": false,
       "goc": "sach",
       "chuDe": [
        "hoa"
       ],
       "nhan": [
        "giu"
       ],
       "nhanRa": {
        "chu": "Phần từ dưới mũi tới cằm dài nhất.",
        "tuViet": true
       },
       "khiNan": {
        "chu": "Kéo dài phần dưới, từ chân mũi xuống cằm.",
        "tuViet": true
       },
       "nguon": [
        "TTTB1",
        "TTTB6",
        "TTTG6",
        "TTTB3",
        "LT3"
       ],
       "mucTin": "các trường phái khác nhau",
       "loi": {
        "thay": {
         "chu": "Dài nhất là quãng từ dưới mũi xuống tới cằm.",
         "tuViet": true
        },
        "xua": {
         "chu": "Có chỗ các cụ nhìn nét này thì bảo là thong dong, chẳng vội vàng gì.",
         "nguon": [
          "TTTB1",
          "TTTB6",
          "TTTG6",
          "TTTB3",
          "LT3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "khen": {
         "chu": "Khen nét này thì người xưa bảo, đường đời càng về sau càng tốt lành.",
         "nguon": [
          "TTTB1",
          "TTTB6",
          "TTTG6",
          "TTTB3",
          "LT3"
         ],
         "mucTin": "các trường phái khác nhau"
        },
        "canh": {
         "chu": "Miếng ngon nhất trong bát, bà đoán bạn gắp sang một bên, để tới cuối bữa mới ăn.",
         "tuViet": true
        },
        "ngan": {
         "chu": "Phần dưới khuôn mặt bạn dài hơn hai phần kia. Xe còn lâu mới tới thì chắc bạn cứ ngồi uống nước, chẳng sốt ruột.",
         "tuViet": true
        },
        "hoi": {
         "chu": "Có chuyện gì vui mà bạn cứ hẹn để hôm khác không? Để dành cũng hay, nhưng cái vui của hôm nay thì chỉ hôm nay mới có.",
         "tuViet": true
        },
        "dan": {
         "chu": "Thứ gì để dành thì cứ để dành, còn chuyện vui hôm nay thì bạn vui luôn hôm nay nhé.",
         "tuViet": true
        },
        "chon": {
         "chu": "Dài xuống tới đây, trông thong thả như người ngồi hóng gió.",
         "tuViet": true
        },
        "lech": {
         "chu": "Riêng phần dưới dài thì người xưa có chỗ khen, có chỗ chê. Bà theo chỗ khen.",
         "nguon": [
          "TTTB1",
          "TTTB6",
          "TTTG6",
          "TTTB3",
          "LT3"
         ],
         "mucTin": "các trường phái khác nhau"
        }
       },
       "hinh": {
        "dinh_tren": -0.2,
        "dinh_giua": -0.2,
        "dinh_duoi": 0.8
       },
       "nhanNguon": "Các sách nói về nét này không giống nhau. Trang theo chỗ khen trong Thần tướng toàn biên."
      }
     ],
     "viSao": {
      "chu": "Các cụ chia mặt làm ba phần, trên là trời, giữa là người, dưới là đất. Ba phần ấy ứng với đầu đời, giữa đời và cuối đời.",
      "nguon": [
       "TTTB2",
       "TTTG5",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    }
   ],
   "MAU": [
    "long-may/ngan-gon",
    "mat/nho-dai",
    "mui/ong-truc",
    "mieng/rong",
    "tai/quan-co"
   ],
   "CACH_XEM": {
    "tieuDe": "Bản đồ khuôn mặt",
    "dan": {
     "chu": "Người xưa chia khuôn mặt ra nhiều chỗ, chỗ nào cũng đặt tên. Dưới đây là năm cách chia bà hay dùng.",
     "tuViet": true
    },
    "muc": [
     {
      "id": "ngu-quan",
      "ten": "Năm bộ phận chính",
      "diem": [
       [
        "tai",
        "Thái thính quan"
       ],
       [
        "long-may",
        "Bảo thọ quan"
       ],
       [
        "mat",
        "Giám sát quan"
       ],
       [
        "mui",
        "Thẩm biện quan"
       ],
       [
        "mieng",
        "Xuất nạp quan"
       ]
      ],
      "cau": [
       {
        "chu": "Người xưa chọn trên mặt ra năm chỗ chính, gọi là ngũ quan. Mỗi chỗ lại được đặt một cái tên như chức quan trong triều, nghe oai lắm.",
        "nguon": [
         "TTTB2",
         "LT2"
        ],
        "mucTin": "chắc"
       },
       {
        "chu": "Lúc ngồi nặn, lượt đầu bà hỏi đúng năm chỗ ấy, là mày, mắt, mũi, miệng với tai.",
        "tuViet": true
       }
      ]
     },
     {
      "id": "ngu-nhac",
      "ten": "Năm ngọn núi",
      "diem": [
       [
        "tran",
        "Nam nhạc, Hành Sơn"
       ],
       [
        "cam",
        "Bắc nhạc, Hằng Sơn"
       ],
       [
        "mui",
        "Trung nhạc, Tung Sơn"
       ],
       [
        "go-ma",
        "Đông nhạc Thái Sơn bên trái, Tây nhạc Hoa Sơn bên phải"
       ]
      ],
      "cau": [
       {
        "chu": "Có khi các cụ nhìn mặt như nhìn núi. Chỗ nào nhô lên thì ví với một ngọn núi lớn bên Trung Hoa, đủ năm ngọn, gọi là ngũ nhạc.",
        "nguon": [
         "TTTB2",
         "TTTB6",
         "LT2"
        ],
        "mucTin": "chắc"
       },
       {
        "chu": "Mũi là ngọn đứng giữa. Trán, cằm với hai gò má là bốn ngọn kia, chầu quanh cái mũi.",
        "nguon": [
         "TTTB2",
         "TTTB6",
         "LT2"
        ],
        "mucTin": "chắc"
       }
      ]
     },
     {
      "id": "tam-dinh",
      "ten": "Ba phần của mặt",
      "diem": [
       [
        "tam-dinh",
        "Thượng đình, trung đình, hạ đình"
       ]
      ],
      "cau": [
       {
        "chu": "Chia theo bề dọc thì mặt có ba phần, người xưa gọi là tam đình. Từ chân tóc tới mày là phần trên, từ mày tới dưới mũi là phần giữa, còn lại tới cằm là phần dưới.",
        "nguon": [
         "TTTB1",
         "TTTG5",
         "PKB"
        ],
        "mucTin": "chắc"
       }
      ]
     },
     {
      "id": "cung",
      "ten": "Mười hai cung",
      "diem": [
       [
        "an-duong",
        "Mệnh"
       ],
       [
        "long-may",
        "Huynh đệ"
       ],
       [
        "mui",
        "Tài bạch"
       ],
       [
        "tran",
        "Quan lộc"
       ]
      ],
      "cau": [
       {
        "chu": "Kỹ hơn thì người xưa chia mặt ra mười hai cung, mỗi cung xem một chuyện. Bà chỉ kể vài cung thôi, kể hết thì tới tối.",
        "nguon": [
         "TTTB1",
         "PKB",
         "LT2"
        ],
        "mucTin": "chắc"
       },
       {
        "chu": "Giữa hai mày là cung Mệnh, đôi mày là cung Huynh đệ, xem chuyện anh em. Mũi là cung Tài bạch, xem chuyện tiền nong. Giữa trán là cung Quan lộc, xem việc công.",
        "nguon": [
         "TTTB1",
         "PKB",
         "LT2"
        ],
        "mucTin": "chắc"
       }
      ]
     },
     {
      "id": "nam-hinh",
      "ten": "Năm hình",
      "diem": [
       [
        "dang-mat",
        "Kim, mộc, thủy, hỏa, thổ"
       ]
      ],
      "cau": [
       {
        "chu": "Các cụ còn nhìn cả dáng người mà chia ra năm hình. Kim thì vuông, mộc thì dài, thủy thì tròn, hỏa thì trên thon dưới rộng, còn thổ thì dày.",
        "nguon": [
         "TTTB1",
         "TTTB2",
         "TTTG4"
        ],
        "mucTin": "khá chắc"
       },
       {
        "chu": "Có chỗ các cụ cho mỗi hình đi với một chữ. Mộc là chữ nhân, kim là chữ nghĩa, hỏa là chữ lễ, thủy là chữ trí, thổ là chữ tín.",
        "nguon": [
         "TTTB1",
         "TTTB2",
         "TTTG4"
        ],
        "mucTin": "khá chắc"
       }
      ]
     }
    ],
    "nhac": {
     "chu": "Đó là lời người xưa. Nét mặt không cho biết của cải, tài trí hay đức hạnh của ai.",
     "tuViet": true
    }
   },
   "KHAM_PHA": {
    "tieuDe": "Năm mươi mốt dáng nét",
    "dan": {
     "chu": "Không muốn chọn thì cứ mở ra đọc. Chạm một bộ phận, rồi chạm từng dáng.",
     "tuViet": true
    }
   },
   "KHOA_HOC": {
    "tieuDe": "Nói thẳng: nhìn mặt mà đoán tính người thì hay sai",
    "doan": [
     {
      "chu": "Bạn mới thoáng thấy một khuôn mặt, chừng một phần mười giây, trong đầu đã có ấn tượng rồi. Nhìn lâu thêm thì mình tin mình hơn, còn ấn tượng ấy thì ít đổi.",
      "nguon": [
       "WT06"
      ],
      "mucTin": "khá chắc",
      "kyHon": "Ta nhìn một gương mặt chừng một phần mười giây là trong đầu đã có ấn tượng. Nhìn lâu thêm thì ta tin mình hơn, còn ấn tượng thì ít đổi."
     },
     {
      "chu": "Nhiều người cùng một ấn tượng cũng chưa hẳn là đúng. Bên Mỹ có lần đưa ảnh hai ứng cử viên cho người ta đoán đảng, trúng hơn một nửa một chút. Tới khi hai người ấy cùng nam hay cùng nữ, cùng gốc gác, tuổi không quá xa nhau, thì gần như tung đồng xu.",
      "nguon": [
       "TO15"
      ],
      "mucTin": "khá chắc",
      "kyHon": "Nhiều người cùng một ấn tượng, nhưng cùng ý với nhau chưa phải là đúng. Người ta từng đưa ảnh hai ứng cử viên ở Mỹ cho người khác đoán xem ai thuộc đảng nào, trung bình trúng 56 phần trăm. Tới khi chỉ tính những cặp đều là nam hoặc đều là nữ, cùng gốc gác, cách nhau chưa tới 25 tuổi thì còn chừng 51 phần trăm, gần như tung đồng xu."
     },
     {
      "chu": "Lại còn chuyện này nữa. Cùng một người, chụp hai tấm ảnh khác nhau, mà người xem đã có hai ấn tượng khác nhau rồi.",
      "nguon": [
       "TP14",
       "TO15"
      ],
      "mucTin": "chắc",
      "kyHon": "Cùng một người, chụp hai tấm ảnh khác nhau đã cho người xem hai ấn tượng khác nhau."
     },
     {
      "chu": "Cũng có nhà nghiên cứu bảo vẫn đúng được một chút. Vài năm trước có bài gom nhiều nghiên cứu về chuyện nhìn mặt đoán ai đáng tin, thấy có liên hệ, mà nhỏ. Đem dùng thật thì chẳng được mấy.",
      "nguon": [
       "FO21",
       "BO15"
      ],
      "mucTin": "khá chắc",
      "kyHon": "Cũng có nhà nghiên cứu cho rằng vẫn có một chút đúng. Năm 2021, một bài gom nhiều nghiên cứu về chuyện nhìn mặt mà đoán ai đáng tin cũng thấy có liên hệ, nhưng nhỏ, đem dùng thật thì ít giá trị."
     },
     {
      "chu": "Có chuyện buồn bà cũng phải kể. Môn xem tướng từng bị đem ra để xếp người này trên người kia, làm nhiều người đau lòng. Thư viện Y khoa Quốc gia Mỹ gọi đây là giả khoa học, đã bị bác bỏ.",
      "nguon": [
       "NLM"
      ],
      "mucTin": "khá chắc",
      "kyHon": "Môn xem tướng từng bị đem ra để xếp người này trên người kia, gây nhiều chuyện đau lòng. Thư viện Y khoa Quốc gia Mỹ gọi đây là giả khoa học đã bị bác bỏ."
     },
     {
      "chu": "Thế sao nghe vẫn thấy trúng? Vì lời chung chung thì ai cũng nhận là của mình. Có thầy giáo ở Mỹ phát cho gần bốn mươi sinh viên cùng một tờ nhận xét, ai cũng tưởng viết riêng cho mình. Hỏi đúng tới đâu, trung bình họ chấm hơn bốn trên năm điểm.",
      "nguon": [
       "FORER"
      ],
      "mucTin": "khá chắc",
      "kyHon": "Vậy sao đọc vẫn thấy trúng? Vì lời chung chung thì ai cũng nhận là của mình. Một thầy giáo ở Mỹ từng phát cho 39 sinh viên cùng một tờ nhận xét, mà ai cũng tưởng viết riêng cho mình. Hỏi tờ ấy đúng tới đâu, trung bình họ chấm hơn 4 trên 5 điểm."
     },
     {
      "chu": "Nên bà xem mặt cũng chỉ để ngồi nói chuyện cho vui, biết thêm tục cũ. Chọn người làm hay chọn bạn thì đừng đem mấy lời này ra mà xét.",
      "tuViet": true
     }
    ],
    "sachXua": {
     "tieuDe": "Người xưa cũng dặn như vậy",
     "doan": [
      {
       "chu": "Hơn hai nghìn năm trước đã có một nhà nho viết rằng xem hình dáng không bằng xét tấm lòng. Mà xét tấm lòng lại không bằng xem người ta chọn đường nào mà đi.",
       "nguon": [
        "TUAN"
       ],
       "mucTin": "khá chắc",
       "kyHon": "Tuân Tử, một nhà nho sống cách nay hơn hai nghìn năm, viết rằng xem hình dáng không bằng xét tấm lòng, xét tấm lòng không bằng xem người ta chọn đường nào mà đi."
      },
      {
       "chu": "Các cụ nước mình cũng bảo, muốn biết người thì xem học thức, tâm tình, tài trí, phẩm hạnh. Ngày xưa có ông dáng vẻ chẳng ai khen mà đỗ Trạng nguyên đấy.",
       "nguon": [
        "PKB"
       ],
       "mucTin": "khá chắc",
       "kyHon": "Trong cuốn Việt Nam phong tục, Phan Kế Bính kể qua các cách xem tướng rồi kết rằng muốn biết người thì xem học thức, tâm tình, tài trí, phẩm hạnh. Ông nhắc Mạc Đĩnh Chi, dáng vẻ chẳng ai khen mà đỗ Trạng nguyên."
      },
      {
       "chu": "Thơ cũ nước mình cũng có câu, chữ tâm kia mới bằng ba chữ tài.",
       "nguon": [
        "KIEU"
       ],
       "mucTin": "khá chắc",
       "kyHon": "Truyện Kiều cũng có câu: Chữ tâm kia mới bằng ba chữ tài."
      }
     ]
    }
   },
   "LAY_TU_DAU": {
    "tieuDe": "Lấy từ đâu",
    "dan": {
     "chu": "Lời trên trang dựa vào các sách tướng cũ đã hết bản quyền. Chữ Hán đọc trên mạng, ý do trang tự dịch và viết lại. Trang cố ghi cho đúng với sách, còn sách có đúng với người hay không thì phần trên đã nói.",
     "tuViet": true
    },
    "sach": [
     {
      "bo": "TTTB",
      "nam": "bản in khoảng 1726 đến 1728",
      "ai": "Truyền là của Trần Đoàn đời Tống, Viên Trung Triệt đời Minh sửa lại. In trong bộ Cổ kim đồ thư tập thành.",
      "dung": "Nguồn chính của trang."
     },
     {
      "bo": "TTTG",
      "nam": "bản chép năm 1781",
      "ai": "Đề tên Vương Phác, nhưng bài giới thiệu trong bộ Tứ khố toàn thư bảo tên ấy là gán vào, sách có lẽ do người đời Tống viết.",
      "dung": "Để so với cuốn trên, và lấy thêm vài ý riêng."
     },
     {
      "bo": "RL",
      "nam": "đời Kim, chú giải đời Nguyên",
      "ai": "Trương Hành Giản viết, Tiết Diên Niên chú.",
      "dung": "Dùng cho mắt to tròn, khoảng giữa hai mày và gò má rộng."
     },
     {
      "bo": "LT",
      "nam": "không rõ năm",
      "ai": "Quen gán cho Viên Củng đời Minh. Bản đọc trên mạng chưa rõ chép từ bản in nào.",
      "dung": "Để so với cuốn chính, lấy thêm ý về mắt, môi, cằm và mặt vuông."
     },
     {
      "bo": "XF",
      "nam": "bản có lời tựa đời Minh",
      "ai": "Đề tên Hứa Phụ đời Hán. Chính người viết tựa cũng nói sách có nhiều chỗ đời sau thêm vào.",
      "dung": "Dùng cho mũi và miệng."
     },
     {
      "bo": "TQD",
      "nam": "không rõ năm",
      "ai": "Lời tựa ký tên Vân Cốc sơn nhân. Bản trên mạng nhiều chữ gõ sai.",
      "dung": "Dùng cho gò má, tai áp sát đầu, tai cao và cằm đưa ra, còn lại để so."
     },
     {
      "bo": "BG",
      "nam": "bản có lời bạt đời Thanh",
      "ai": "Không ghi tên người viết.",
      "dung": "Dùng một câu về mày kiếm."
     },
     {
      "bo": "PKB",
      "nam": "1915",
      "ai": "Phan Kế Bính viết bằng tiếng Việt.",
      "dung": "Để biết người Việt mình hiểu tướng thuật ra sao."
     }
    ],
    "khacNhauTieuDe": "Chỗ các sách nói khác nhau",
    "khacNhau": [
     {
      "ve": "Phần dưới dài",
      "doan": {
       "chu": "Hai chỗ ghi là về sau tốt lành, nhưng một trong hai chỗ ấy thêm rằng đời vẫn vất vả. Ba chỗ khác thì chê. Đó là sách xưa viết vậy, trang không tin theo chuyện về sau, chỉ mượn ý thong dong.",
       "nguon": [
        "TTTB1",
        "TTTB6",
        "TTTG6",
        "TTTB3",
        "LT3"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Mày chữ bát, mày ngắn, mày rậm, mũi nhỏ",
      "doan": {
       "chu": "Có khi ngay trong một cuốn cũng chỗ khen chỗ chê, vì sách gom nhiều bài cũ lại. Trang theo chỗ khen.",
       "nguon": [
        "TTTB2",
        "TTTB3",
        "TTTG6",
        "LT2"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Môi dày",
      "doan": {
       "chu": "Thần tướng toàn biên và Liễu Trang khen trung tín, hiếu nghĩa. Thiết quan đao và tục ngữ thì chê. Đó là sách xưa viết vậy, trang không tin theo bên nào, chỉ mượn ý ít nói.",
       "nguon": [
        "TTTB4",
        "LT3",
        "TQD",
        "PKB"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Mũi hơi hếch",
      "doan": {
       "chu": "Thần tướng toàn biên có chỗ ghi là hay cho, có chỗ chê. Hứa Phụ khen mũi cao mà ngẩng lên. Liễu Trang, Thiết quan đao và tục ngữ thì chê. Trang theo chỗ khen.",
       "nguon": [
        "TTTB2",
        "XF2",
        "LT2",
        "TQD",
        "PKB"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Gò má rộng",
      "doan": {
       "chu": "Thần tướng toàn biên và Nhân luân đại thống phú khen, Thiết quan đao chê. Trang theo hai cuốn trước.",
       "nguon": [
        "TTTB8",
        "RL1",
        "TQD"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Hình Kim",
      "doan": {
       "chu": "Thiết quan đao tả đầu tròn mặt tròn, các cuốn khác tả vuông. Trang theo số đông, lấy vuông.",
       "nguon": [
        "TQD",
        "TTTB1",
        "TTTG4"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Chỗ chia ba phần của mặt",
      "doan": {
       "chu": "Có đoạn kể phần giữa từ gốc mũi, phần lớn kể từ đầu mày. Trang lấy đầu mày, giống Phan Kế Bính.",
       "nguon": [
        "TTTB2",
        "TTTB1",
        "TTTG5",
        "PKB"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     },
     {
      "ve": "Mày dựng",
      "doan": {
       "chu": "Cùng một câu mà Thần tướng toàn biên chép là hào sảng, Thái thanh thần giám chép là nóng tính. Khác một chữ mà khen thành chê, nên trang không dùng câu này.",
       "nguon": [
        "TTTB3",
        "TTTG5"
       ],
       "mucTin": "các trường phái khác nhau"
      }
     }
    ],
    "tuVietTieuDe": "Phần trang tự viết",
    "tuViet": [
     {
      "chu": "Mọi câu nối, câu hỏi, câu dặn thêm, câu bà nói lúc nặn, cách soi và cách đo trước gương, cùng phần ghép các nét lại với nhau.",
      "tuViet": true
     },
     {
      "chu": "Câu nào có chữ người xưa, các cụ hay sách xưa là ý của sách, nguồn ghi ở cuối mỗi thẻ. Còn chuyện đời thường kể kèm, như mâm cơm hay chén trà, là trang đặt ra cho dễ hình dung.",
      "tuViet": true
     },
     {
      "chu": "Có bảy dáng mà sách xưa phần lớn là chê. Trang không đồng ý với lời chê ấy nên không chép lại, mà tự viết lời khác: mắt đuôi xuống, môi mỏng, tai đón gió, dái tai gọn, hai mày gần nhau, gò má thoải, cằm thon.",
      "tuViet": true
     },
     {
      "chu": "Ba dáng chỉ dựa một phần vào sách: sống mũi có gờ, trán gọn, cằm vuông.",
      "tuViet": true
     },
     {
      "chu": "Tên tiếng Việt của các dáng do trang dịch hoặc đặt, sách tướng khác có thể gọi khác. Cách tả để soi gương cũng có chỗ theo cách hiểu ngày nay: đoạn sách về mày kiếm và mắt phượng chỉ tả dài, thanh, còn đuôi hơi xếch là trang thêm.",
      "tuViet": true
     }
    ],
    "khongDungTieuDe": "Phần trang bỏ ra ngoài",
    "khongDung": [
     {
      "chu": "Sách có nhiều câu về tuổi thọ, bệnh tật, tù tội, vợ chồng, con cái, và những lời chê chỉ gán cho phụ nữ. Trang bỏ hết. Câu hứa giàu sang, làm quan, câu đoán ai thông minh hay ai tốt bụng thì trang cũng không dùng.",
      "tuViet": true
     },
     {
      "chu": "Màu da, nốt ruồi, sẹo, nếp nhăn, răng, béo gầy: trang không hỏi tới.",
      "tuViet": true
     },
     {
      "chu": "Trang chưa tìm được cuốn Ma Y thần tướng in riêng để đọc, nên không ghi là theo sách ấy. Câu lòng đổi thì nét mặt đổi theo, trang đọc trong Thần tướng toàn biên: có chỗ chép là lời Ma Y, có chỗ chép là lời Trần Đoàn.",
      "tuViet": true
     }
    ]
   },
   "MUC_TIN": {
    "chắc": {
     "nhan": "Từ hai nguồn trở lên cùng ghi"
    },
    "khá chắc": {
     "nhan": "Một nguồn ghi, hoặc các sách chép của nhau"
    },
    "các trường phái khác nhau": {
     "nhan": "Các sách nói khác nhau"
    },
    "tuViet": {
     "nhan": "Lời của trang"
    }
   },
   "CHU": {
    "veBanTron": "Về bàn tròn",
    "cachXem": "Bản đồ khuôn mặt",
    "khamPha": "Các dáng nét",
    "layTuDau": "Lấy từ đâu",
    "batDau": "Bắt đầu soi gương",
    "xemThu": "Xem thử khuôn mặt mẫu",
    "tienDo": "Nét {i} trên {n}",
    "tiep": "Nét tiếp theo",
    "vuotNgang": "Có {n} dáng, vuốt sang ngang để xem hết",
    "truoc": "Nét trước",
    "boQua": "Không chắc, bỏ qua",
    "veGoc": "Trả về dáng gốc",
    "xemKe": "Xem bà kể",
    "themSau": "Soi thêm sáu chỗ",
    "duRoi": "Thế là đủ",
    "doiNet": "Đổi nét này",
    "nanLai": "Nặn lại từ đầu",
    "nhinThang": "Nhìn thẳng",
    "nhinNghieng": "Quay nghiêng",
    "cachSoi": "Cách soi",
    "nghe": "Nghe bà nói",
    "moSach": "Mở sách",
    "nhanNguon": "Nguồn",
    "nhanBoTrong": "Bạn để trống nét này",
    "dangMau": "Đây là khuôn mặt mẫu, chưa phải nét bạn chọn.",
    "nanCuaToi": "Nặn theo nét của tôi",
    "tuyChon": "Dáng này dễ lẫn, không chắc thì bỏ qua",
    "khong3d": "Máy này không dựng được hình 3D, nên bà vẽ khuôn mặt bằng nét. Lời kể vẫn đủ như thường.",
    "khongJs": "Trang cần bật JavaScript để chọn nét. Phần bản đồ khuôn mặt ở dưới vẫn đọc được.",
    "vach": [
     "Phần trên",
     "Phần giữa",
     "Phần dưới"
    ],
    "ngheKe": "Nghe bà kể",
    "nhanDan": "Bà dặn",
    "hoiThem": "Nghe riêng một chuyện",
    "keTiep": "Kể kỹ từng nét",
    "diLam": "Đi làm, đi học",
    "nguoiNha": "Với người nhà",
    "lucMet": "Lúc mệt",
    "viSao": "Sao bà lại nhìn chỗ ấy",
    "nguoiXua": "Người xưa xem thế nào",
    "coDung": "Nhìn mặt có đúng không",
    "sachLech": "Sao chỗ khen chỗ chê",
    "themNet": "Nặn thêm sáu chỗ",
    "daKe": "Nét này bà đã kể ở đầu buổi rồi.",
    "nguonBuoi": "Buổi này lấy ý từ đâu",
    "kyHon": "Kể kỹ hơn",
    "moDang": "Mở từng dáng nét"
   },
   "CHAN_TRANG": {
    "loi": {
     "chu": "Khuôn mặt đất còn nhắm mắt, đợi bạn tới soi.",
     "tuViet": true
    },
    "chiThamKhao": {
     "chu": "Nội dung trên trang chỉ để tham khảo và giải trí, không thay cho lời khuyên chuyên môn. Xin đừng dùng để xét người khác.",
     "tuViet": true
    }
   },
   "THANH": {
    "may_cong": {
     "khoi": "may",
     "coAm": true,
     "am": "thẳng",
     "duong": "cong",
     "goc": "cung mày nhô 2,2",
     "khi1": "nhô 5",
     "khiTru1": "gần thẳng (-0,6)"
    },
    "may_day": {
     "khoi": "may",
     "coAm": true,
     "am": "mảnh",
     "duong": "rậm",
     "goc": "bản mày dày 3,3",
     "khi1": "dày 5,8",
     "khiTru1": "dày 0,8"
    },
    "may_dai": {
     "khoi": "may",
     "coAm": true,
     "am": "ngắn",
     "duong": "dài quá khóe mắt",
     "goc": "dài 23,5",
     "khi1": "dài 30,5",
     "khiTru1": "dài 16,5"
    },
    "may_nghieng": {
     "khoi": "may",
     "coAm": true,
     "am": "đuôi thấp",
     "duong": "đuôi xếch lên",
     "goc": "đuôi ngang đầu mày",
     "khi1": "đuôi lên 6,2, đầu mày xuống 0,8",
     "khiTru1": "ngược lại"
    },
    "may_cach": {
     "khoi": "may",
     "coAm": true,
     "am": "hai mày gần nhau",
     "duong": "hai mày xa nhau",
     "goc": "cách nhau 21",
     "khi1": "cách 28",
     "khiTru1": "cách 14"
    },
    "mat_dai": {
     "khoi": "mat",
     "coAm": true,
     "am": "ngắn",
     "duong": "dài",
     "goc": "mắt dài 20",
     "khi1": "dài 24",
     "khiTru1": "dài 16"
    },
    "mat_mo": {
     "khoi": "mat",
     "coAm": true,
     "am": "mở nhẹ",
     "duong": "mở to",
     "goc": "khe mắt cao 5,5",
     "khi1": "cao 8,7",
     "khiTru1": "cao 2,3"
    },
    "mat_nghieng": {
     "khoi": "mat",
     "coAm": true,
     "am": "khóe ngoài thấp",
     "duong": "khóe ngoài cao",
     "goc": "hai khóe ngang",
     "khi1": "khóe ngoài lên 3,4, khóe trong xuống 3,4",
     "khiTru1": "ngược lại"
    },
    "mat_cuoi": {
     "khoi": "mat",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "mí dưới nâng như đang cười",
     "goc": "mí dưới cách tâm mắt 2,1",
     "khi1": "mí dưới nâng 2,2",
     "khiTru1": null
    },
    "mui_song_cao": {
     "khoi": "dau",
     "coAm": true,
     "am": "sống mũi thoải",
     "duong": "sống mũi cao",
     "goc": "sống nhô 2 ở gốc, 9 ở gần chóp",
     "khi1": "sống nhô thêm 4,5",
     "khiTru1": "bớt 4,5"
    },
    "mui_dau_tron": {
     "khoi": "dau",
     "coAm": true,
     "am": "đầu mũi thanh",
     "duong": "đầu mũi tròn",
     "goc": "đầu mũi bán kính 5",
     "khi1": "rộng thêm 42%, cao thêm 30%, nhô thêm 2",
     "khiTru1": "thu lại chừng đó"
    },
    "mui_canh_rong": {
     "khoi": "dau",
     "coAm": true,
     "am": "cánh hẹp",
     "duong": "cánh rộng",
     "goc": "mỗi cánh cách giữa 8,3",
     "khi1": "mỗi bên ra thêm 3,4",
     "khiTru1": "mỗi bên vào 3,4"
    },
    "mui_hech": {
     "khoi": "dau",
     "coAm": true,
     "am": "đầu mũi chúc",
     "duong": "đầu mũi hướng lên",
     "goc": "chân mũi ngang",
     "khi1": "chóp lên 5",
     "khiTru1": "chóp xuống 5"
    },
    "mui_go": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "sống mũi có gờ",
     "goc": "sống trơn",
     "khi1": "giữa sống nhô thêm 4",
     "khiTru1": null
    },
    "mieng_rong": {
     "khoi": "dau",
     "coAm": true,
     "am": "hẹp",
     "duong": "rộng",
     "goc": "miệng rộng 37",
     "khi1": "rộng 52",
     "khiTru1": "rộng 22"
    },
    "moi_tren": {
     "khoi": "dau",
     "coAm": true,
     "am": "mỏng",
     "duong": "dày",
     "goc": "môi trên cao 4,6",
     "khi1": "dày thêm 75%, nhô thêm 2",
     "khiTru1": "mỏng đi 75%"
    },
    "moi_duoi": {
     "khoi": "dau",
     "coAm": true,
     "am": "mỏng",
     "duong": "dày",
     "goc": "môi dưới cao 6",
     "khi1": "dày thêm 70%, nhô thêm 2,2",
     "khiTru1": "mỏng đi 70%"
    },
    "khoe_mieng": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "khóe cong lên",
     "goc": "khóe ngang",
     "khi1": "khóe lên 4,6",
     "khiTru1": null
    },
    "mieng_goc": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "khóe vuông góc",
     "goc": "khóe thon nhọn",
     "khi1": "môi ở khóe dày thêm 2 mỗi phía, nhô 1,6",
     "khiTru1": null
    },
    "tai_dai": {
     "khoi": "tai",
     "coAm": true,
     "am": "dái tai gọn",
     "duong": "dái tai dày",
     "goc": "dái dài 1",
     "khi1": "dài thêm 3,8, rộng thêm 55%",
     "khiTru1": "thu lại chừng đó"
    },
    "tai_venh": {
     "khoi": "tai",
     "coAm": true,
     "am": "áp sát",
     "duong": "mở ra trước",
     "goc": "tai mở 24 độ",
     "khi1": "mở 56 độ",
     "khiTru1": "áp sát, -8 độ"
    },
    "tai_cao": {
     "khoi": "tai",
     "coAm": true,
     "am": "thấp",
     "duong": "cao hơn mày",
     "goc": "chóp tai ngang mày",
     "khi1": "cả tai lên 7",
     "khiTru1": "cả tai xuống 7"
    },
    "tai_to": {
     "khoi": "tai",
     "coAm": true,
     "am": "nhỏ",
     "duong": "to",
     "goc": "tai cao 40",
     "khi1": "to thêm 28%",
     "khiTru1": "nhỏ đi 28%"
    },
    "tran_rong": {
     "khoi": "dau",
     "coAm": true,
     "am": "hẹp",
     "duong": "rộng",
     "goc": "bề ngang trán 93",
     "khi1": "rộng thêm 13%",
     "khiTru1": "hẹp đi 13%"
    },
    "tran_tron": {
     "khoi": "dau",
     "coAm": true,
     "am": "phẳng, chân tóc ngang",
     "duong": "cong",
     "goc": "trán phẳng vừa",
     "khi1": "giữa trán nhô 5,5, hai góc chân tóc xuống 7,5",
     "khiTru1": "ngược lại, chân tóc thành đường ngang"
    },
    "go_ma_cao": {
     "khoi": "dau",
     "coAm": true,
     "am": "thoải",
     "duong": "cao",
     "goc": "gò má nhô 3",
     "khi1": "nhô thêm 5",
     "khiTru1": "bớt 5"
    },
    "go_ma_rong": {
     "khoi": "dau",
     "coAm": true,
     "am": "hẹp",
     "duong": "rộng tới mang tai",
     "goc": "bề ngang gò má 100",
     "khi1": "rộng thêm 13%",
     "khiTru1": "hẹp đi 13%"
    },
    "cam_rong": {
     "khoi": "dau",
     "coAm": true,
     "am": "hẹp",
     "duong": "rộng",
     "goc": "bề ngang ở cằm 45",
     "khi1": "rộng thêm 42%",
     "khiTru1": "hẹp đi 42%"
    },
    "cam_goc": {
     "khoi": "dau",
     "coAm": true,
     "am": "quai hàm trơn",
     "duong": "quai hàm có góc",
     "goc": "viền hàm cong đều",
     "khi1": "góc hàm ra thêm 24%, xuống 3,5",
     "khiTru1": "viền tròn hơn"
    },
    "cam_nhon": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "thon",
     "goc": "cằm tròn vừa",
     "khi1": "viền dưới thu 30%, chóp xuống 2,8",
     "khiTru1": null
    },
    "cam_dua": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "đưa ra trước",
     "goc": "cằm thẳng dưới môi",
     "khi1": "cằm ra trước 8,5",
     "khiTru1": null
    },
    "dang_dai": {
     "khoi": "dau",
     "coAm": true,
     "am": "ngắn",
     "duong": "dài",
     "goc": "mặt cao 130 (chân tóc tới cằm)",
     "khi1": "cao thêm 12%, hẹp đi 7%",
     "khiTru1": "ngược lại"
    },
    "dang_ham": {
     "khoi": "dau",
     "coAm": true,
     "am": "hàm hẹp",
     "duong": "hàm rộng",
     "goc": "bề ngang hàm 70",
     "khi1": "rộng thêm 24%",
     "khiTru1": "hẹp đi 24%"
    },
    "dang_day": {
     "khoi": "dau",
     "coAm": false,
     "am": "(không dùng số âm)",
     "duong": "viền đầy",
     "goc": "má phẳng vừa",
     "khi1": "ngang má thêm 13%, má nhô 3",
     "khiTru1": null
    },
    "dinh_tren": {
     "khoi": "dau",
     "coAm": true,
     "am": "phần trên ngắn",
     "duong": "phần trên dài, trán cao",
     "goc": "mày tới chân tóc 43,3",
     "khi1": "chân tóc lên 10,5",
     "khiTru1": "chân tóc xuống 10,5"
    },
    "dinh_giua": {
     "khoi": "dau",
     "coAm": true,
     "am": "phần giữa ngắn",
     "duong": "phần giữa dài",
     "goc": "mày tới chân mũi 43,4",
     "khi1": "mày lên 5,2, chân mũi xuống 5,2",
     "khiTru1": "ngược lại"
    },
    "dinh_duoi": {
     "khoi": "dau",
     "coAm": true,
     "am": "phần dưới ngắn",
     "duong": "phần dưới dài",
     "goc": "chân mũi tới cằm 43,3",
     "khi1": "cằm xuống 9,5",
     "khiTru1": "cằm lên 9,5"
    }
   },
   "NGUON": {
    "TTTB1": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 631",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第631卷"
    },
    "TTTB2": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 632",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第632卷"
    },
    "TTTB3": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 633",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第633卷"
    },
    "TTTB4": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 634",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第634卷"
    },
    "TTTB6": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 636",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第636卷"
    },
    "TTTB7": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 637",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第637卷"
    },
    "TTTB8": {
     "loai": "sach",
     "bo": "TTTB",
     "ten": "Thần tướng toàn biên",
     "chuong": "quyển 638",
     "tenHan": "神相全編",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第638卷"
    },
    "TTTG3": {
     "loai": "sach",
     "bo": "TTTG",
     "ten": "Thái thanh thần giám",
     "chuong": "quyển 3",
     "tenHan": "太清神鑑",
     "url": "https://zh.wikisource.org/wiki/太清神鑑_(四庫全書本)/卷3"
    },
    "TTTG4": {
     "loai": "sach",
     "bo": "TTTG",
     "ten": "Thái thanh thần giám",
     "chuong": "quyển 4",
     "tenHan": "太清神鑑",
     "url": "https://zh.wikisource.org/wiki/太清神鑑_(四庫全書本)/卷4"
    },
    "TTTG5": {
     "loai": "sach",
     "bo": "TTTG",
     "ten": "Thái thanh thần giám",
     "chuong": "quyển 5",
     "tenHan": "太清神鑑",
     "url": "https://zh.wikisource.org/wiki/太清神鑑_(四庫全書本)/卷5"
    },
    "TTTG6": {
     "loai": "sach",
     "bo": "TTTG",
     "ten": "Thái thanh thần giám",
     "chuong": "quyển 6",
     "tenHan": "太清神鑑",
     "url": "https://zh.wikisource.org/wiki/太清神鑑_(四庫全書本)/卷6"
    },
    "LT2": {
     "loai": "sach",
     "bo": "LT",
     "ten": "Liễu Trang tướng pháp",
     "chuong": "phần 2",
     "tenHan": "柳莊相法",
     "url": "https://simplelits.com/books/classical/classical-08783-柳庄相法/2"
    },
    "LT3": {
     "loai": "sach",
     "bo": "LT",
     "ten": "Liễu Trang tướng pháp",
     "chuong": "phần 3",
     "tenHan": "柳莊相法",
     "url": "https://simplelits.com/books/classical/classical-08783-柳庄相法/3"
    },
    "TQD": {
     "loai": "sach",
     "bo": "TQD",
     "ten": "Thần tướng thiết quan đao",
     "chuong": null,
     "tenHan": "神相鐵關刀",
     "url": "https://zh.wikisource.org/wiki/神相鐵關刀"
    },
    "BG": {
     "loai": "sach",
     "bo": "BG",
     "ten": "Băng giám",
     "chuong": null,
     "tenHan": "冰鑑",
     "url": "https://zh.wikisource.org/wiki/冰鑑"
    },
    "PKB": {
     "loai": "sach",
     "bo": "PKB",
     "ten": "Việt Nam phong tục",
     "chuong": "mục Tướng thuật",
     "tenHan": null,
     "url": "https://vi.wikisource.org/wiki/Việt_Nam_phong_tục/III.24"
    },
    "XF6": {
     "loai": "sach",
     "bo": "XF",
     "ten": "Hứa Phụ tướng pháp",
     "chuong": "thiên 6, xem miệng",
     "tenHan": "許負相法",
     "url": "https://zh.wikisource.org/wiki/許負相法/相口篇第六"
    },
    "XF2": {
     "loai": "sach",
     "bo": "XF",
     "ten": "Hứa Phụ tướng pháp",
     "chuong": "thiên 2, xem mũi",
     "tenHan": "許負相法",
     "url": "https://zh.wikisource.org/wiki/許負相法/相鼻篇第二"
    },
    "RL1": {
     "loai": "sach",
     "bo": "RL",
     "ten": "Nhân luân đại thống phú",
     "chuong": "quyển thượng",
     "tenHan": "人倫大統賦",
     "url": "https://zh.wikisource.org/wiki/人倫大統賦_(四庫全書本)/卷上"
    },
    "TUAN": {
     "loai": "sach",
     "bo": "TUAN",
     "ten": "Tuân Tử",
     "chuong": "thiên Phi tướng, chép lại ở quyển 647",
     "tenHan": "荀子",
     "url": "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第647卷"
    },
    "KIEU": {
     "loai": "sach",
     "bo": "KIEU",
     "ten": "Truyện Kiều",
     "chuong": "đoạn kết",
     "tenHan": null,
     "url": "https://vi.wikisource.org/wiki/Truyện_Kiều"
    },
    "WT06": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Willis và Todorov, 2006",
     "chuong": "tạp chí Psychological Science",
     "tenHan": null,
     "url": "https://doi.org/10.1111/j.1467-9280.2006.01750.x"
    },
    "TO15": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Todorov và cộng sự, 2015",
     "chuong": "bài tổng quan trên Annual Review of Psychology",
     "tenHan": null,
     "url": "https://doi.org/10.1146/annurev-psych-113011-143831"
    },
    "TP14": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Todorov và Porter, 2014",
     "chuong": "tạp chí Psychological Science",
     "tenHan": null,
     "url": "https://doi.org/10.1177/0956797614532474"
    },
    "FO21": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Foo và cộng sự, 2021",
     "chuong": "bài gộp nhiều nghiên cứu",
     "tenHan": null,
     "url": "https://doi.org/10.1177/01461672211048110"
    },
    "BO15": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Bonnefon và cộng sự, 2015",
     "chuong": "tạp chí Trends in Cognitive Sciences",
     "tenHan": null,
     "url": "https://doi.org/10.1016/j.tics.2015.05.002"
    },
    "NLM": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Thư viện Y khoa Quốc gia Mỹ",
     "chuong": "trưng bày về môn xem tướng và trí tuệ nhân tạo",
     "tenHan": null,
     "url": "https://www.nlm.nih.gov/exhibition/artificial-intelligence-and-physiognomy/index.html"
    },
    "FORER": {
     "loai": "nghien-cuu",
     "bo": "KH",
     "ten": "Hiệu ứng Barnum",
     "chuong": "mục từ trên Wikipedia, kể thí nghiệm của Forer",
     "tenHan": null,
     "url": "https://en.wikipedia.org/wiki/Barnum_effect"
    }
   },
   "GOP": {
    "long": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người hay để phần, từ miếng ngon, chỗ ngồi mát tới câu nói dễ nghe.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy có chuyện tấm lòng nữa.",
      "tuViet": true
     }
    },
    "tri": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người nghe chưa hết câu đố đã tìm ra lời giải.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy có chuyện hay nghĩ, hay để ý nữa.",
      "tuViet": true
     }
    },
    "chi": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người đã nhắm con đường nào là đi tới cuối con đường ấy.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy cái nết bền chí nữa.",
      "tuViet": true
     }
    },
    "loi": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người thích trò chuyện, lúc nào cũng có sẵn câu để nói.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy có chuyện lời ăn tiếng nói nữa.",
      "tuViet": true
     }
    },
    "nep": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người dùng xong cái gì cất lại chỗ ấy, cuối ngày không sót món nào.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy có chuyện nếp sống nữa.",
      "tuViet": true
     }
    },
    "hoa": {
     "mo": {
      "chu": "Gom cả khuôn mặt lại thì ra chuyện một người đi qua chỗ ồn mà chỗ ấy dịu xuống.",
      "tuViet": true
     },
     "con": {
      "chu": "Cũng khuôn mặt ấy, bà còn thấy cái nết ưa hòa thuận nữa.",
      "tuViet": true
     }
    }
   },
   "NOI": {
    "tri+hoa": [
     {
      "chu": "Để ý thì nhiều mà bạn không khoe. Người ta hỏi tới bạn mới nói, nói xong lại cười, nên ai nghe cũng thấy nhẹ.",
      "tuViet": true
     },
     {
      "chu": "Bạn hay để ý mà nết lại dịu. Thấy người ta kể nhầm một đoạn, bà đoán bạn đợi lúc vắng rồi mới nói khẽ.",
      "tuViet": true
     }
    ],
    "long+hoa": [
     {
      "chu": "Hai chuyện này gần nhau như cơm với canh, vừa hay nhường vừa hay để phần. Có điều chỗ cần để ý cũng chung một chỗ: nhường mãi rồi quên phần mình.",
      "tuViet": true
     },
     {
      "chu": "Bên thì dịu, bên thì hay để ý người ta thiếu gì. Ngồi cạnh bạn chắc dễ chịu lắm, chỉ có bạn là hay quên gắp cho mình.",
      "tuViet": true
     }
    ],
    "mem": [
     {
      "chu": "Mềm lại thêm mềm. Đi ăn mà hỏi bạn ăn gì, bà đoán bạn bảo gì cũng được, rồi chiều theo người ta thật.",
      "tuViet": true
     },
     {
      "chu": "Hai chỗ đều là cái nết nhường. Ai lỡ giẫm phải chân bạn, chắc người ta chưa kịp xin lỗi thì bạn đã bảo không sao rồi.",
      "tuViet": true
     }
    ],
    "hoa+hoa": [
     {
      "chu": "Đã dịu còn dịu thêm. Cả bàn đang to tiếng, bạn kéo ghế ngồi xuống, bà đoán người ta hạ giọng lúc nào không hay.",
      "tuViet": true
     },
     {
      "chu": "Ghép lại thì vẫn một chuyện: chỗ nào đang ồn mà bạn đi qua, chỗ ấy dịu xuống. Chắc bạn cũng chẳng biết là nhờ mình.",
      "tuViet": true
     }
    ],
    "nep+hoa": [
     {
      "chu": "Ngăn nắp mà không làm ai ngộp. Bà đoán nhà bạn gọn, nhưng khách tới thì vẫn được gác chân.",
      "tuViet": true
     },
     {
      "chu": "Một bên giữ nếp, một bên dễ chiều. Ghép vào thì giờ cơm bạn vẫn nhớ, mà ai về muộn chắc bạn cũng chẳng cằn nhằn.",
      "tuViet": true
     }
    ],
    "mem|quyet": [
     {
      "chu": "Một bên mềm, một bên cứng, tưởng kéo nhau hai ngả. Bà ghép lại thì ra thế này: người thì bạn nhường, còn việc đã nhận thì bạn không buông.",
      "tuViet": true
     },
     {
      "chu": "Nghe thì ngược, đằng thì hay bỏ qua, đằng thì tự mình định lấy. Mà vẫn ở chung được. Ngồi chỗ nào bạn cũng chiều người ta, tới việc của mình thì bạn tự quyết.",
      "tuViet": true
     }
    ],
    "loi+hoa": [
     {
      "chu": "Vừa có chuyện để kể, vừa chịu nghe người khác. Thế nên ngồi với bạn, bà đoán ai cũng có phần được nói.",
      "tuViet": true
     },
     {
      "chu": "Bạn thích chuyện trò mà tính lại hay nhường. Kể đang hay, thấy người bên cạnh cũng muốn nói, chắc bạn dừng lại ngay.",
      "tuViet": true
     }
    ],
    "chi+hoa": [
     {
      "chu": "Trong thì chắc mà ngoài thì êm. Ý bạn đã định thì không đổi, có điều bạn nói ra nhỏ nhẹ nên chẳng ai thấy gắt.",
      "tuViet": true
     },
     {
      "chu": "Một bên làm tới nơi, một bên hay nhường. Bà ghép lại thì thấy bạn cứ cười, cứ gật, rồi việc mình đã nhận thì vẫn làm cho xong.",
      "tuViet": true
     }
    ],
    "nhanh": [
     {
      "chu": "Thế là hai chỗ cùng bảo một chuyện: bạn nghe tới đâu, tay làm tới đó. Người ta còn đang tìm cái bút, chắc bạn đã viết xong rồi.",
      "tuViet": true
     },
     {
      "chu": "Ghép vào thì ra cái nết nhanh chân nhanh tay. Chuyện mới kể nửa chừng, bà đoán bạn đã hiểu và đứng dậy đi làm.",
      "tuViet": true
     }
    ],
    "long+chi": [
     {
      "chu": "Trong lòng thì mềm, tới lúc làm lại chắc tay. Nên đã nhận giúp ai thì bạn giúp tới nơi, không bỏ giữa chừng.",
      "tuViet": true
     },
     {
      "chu": "Bạn để ý người ta cần gì, mà đã nhận là làm cho xong. Nhà bên nhờ trông nồi cháo, chắc bạn đứng khuấy tới lúc tắt bếp.",
      "tuViet": true
     }
    ],
    "chi+nep": [
     {
      "chu": "Quyết thì nhanh mà làm thì kỹ. Bà đoán bạn đóng cái đinh nào là cái đinh ấy nằm yên, sang năm treo nón vẫn chắc.",
      "tuViet": true
     },
     {
      "chu": "Đã nhận việc lại còn tính trước tính sau. Mai phải làm gì, chắc tối nay bạn viết ra giấy, sáng dậy cứ thế mà làm cho hết.",
      "tuViet": true
     }
    ],
    "nhanh|ben": [
     {
      "chu": "Bên thì nghe xong là làm, bên thì cứ từ từ mà đi. Bà ghép lại thì thấy bạn bắt tay vào sớm, còn đường dài thì bạn đi thong thả.",
      "tuViet": true
     },
     {
      "chu": "Hai chuyện này đi chung đường chắc cãi nhau, bên thì giục, bên thì bảo đừng vội. Bà đoán việc nhỏ bạn làm liền tay, việc dài hơi thì bạn bước từ từ.",
      "tuViet": true
     }
    ],
    "tri+chi": [
     {
      "chu": "Nghĩ thì nhanh mà đi thì bền. Trong đầu vẽ ra con đường nào, đôi chân bạn chịu khó đi cho hết con đường ấy.",
      "tuViet": true
     },
     {
      "chu": "Bạn ham xem ham hỏi, mà hỏi xong là làm thật. Thấy người ta đan rổ, chắc bạn xin ít nan về đan cho ra được một cái mới nghỉ.",
      "tuViet": true
     }
    ],
    "chi+chi": [
     {
      "chu": "Vẫn một nết ấy mà bà gặp hai lần. Bạn đã nhắm con đường nào thì chắc bạn đi tới cuối, mưa thì đội nón mà đi.",
      "tuViet": true
     },
     {
      "chu": "Gom vào thì chỉ có một chuyện: bạn không thích bỏ dở. Cái áo đan sắp xong rồi, bà đoán khuya mấy bạn cũng đan cho hết hàng.",
      "tuViet": true
     }
    ],
    "chi+loi": [
     {
      "chu": "Nói được mà làm cũng được. Bạn rủ cả nhóm đi đâu, bà đoán người xách túi ra cửa trước tiên là chính bạn.",
      "tuViet": true
     },
     {
      "chu": "Một bên hay kể, một bên hay làm cho xong. Thế nên bạn rủ ai làm gì, chắc họ tin, vì họ thấy bạn làm thật rồi.",
      "tuViet": true
     }
    ],
    "quyet": [
     {
      "chu": "Hai bên cùng một lời: việc của bạn thì bạn tự định. Người ta còn đang bàn đi đường nào, bà đoán trong bụng bạn đã chọn xong.",
      "tuViet": true
     },
     {
      "chu": "Đã cứng lại còn cứng thêm. Việc gì bạn gật đầu nhận rồi thì chắc người ta cứ thế về ngủ, sáng ra đã thấy bạn làm.",
      "tuViet": true
     }
    ],
    "long+tri": [
     {
      "chu": "Vừa hay để phần vừa hay để ý, nên bạn thương ai là thương đúng chỗ. Người ta cần cái ô thì bạn đưa cái ô, chẳng đưa cái bánh.",
      "tuViet": true
     },
     {
      "chu": "Bạn tinh ý mà cái bụng lại hay nghĩ tới người khác. Ai ngồi co vai một chút, chắc bạn đã đứng dậy khép bớt cửa sổ.",
      "tuViet": true
     }
    ],
    "long+long": [
     {
      "chu": "Hai chỗ cùng kể một chuyện là bụng bạn hay nghĩ tới người ta. Miếng ngon, chỗ ngồi mát, bà đoán bạn đều nhớ chừa cho người tới sau.",
      "tuViet": true
     },
     {
      "chu": "Lại thêm một chỗ nữa bảo bạn hay nghĩ tới người khác. Trên đĩa còn một miếng cam, chắc bạn nhìn quanh một vòng rồi mới dám ăn.",
      "tuViet": true
     }
    ],
    "long+nep": [
     {
      "chu": "Thương người mà bạn vẫn biết liệu sức mình. Giúp ai cũng tính trước một chút, nên bạn giúp được lâu.",
      "tuViet": true
     },
     {
      "chu": "Một bên hay để phần, một bên hay lo trước. Bà ghép lại thì ra thế này: cơm chưa dọn, bạn đã xúc riêng một bát cho người về sau.",
      "tuViet": true
     }
    ],
    "long+loi": [
     {
      "chu": "Đã thương người lại khéo nói. Lời khuyên nào khó nghe, để bạn nói ra chắc cũng bớt đắng đi một nửa.",
      "tuViet": true
     },
     {
      "chu": "Bạn thích nói chuyện mà vẫn để ý người ngồi nghe. Thấy ai đang buồn, bà đoán bạn lựa chuyện khác kể cho người ta dễ thở.",
      "tuViet": true
     }
    ],
    "tri+nep": [
     {
      "chu": "Ý mới thì nhiều mà vẫn có ngăn có nắp. Bạn ghi điều nào ra giấy, bà đoán điều ấy thành việc thật.",
      "tuViet": true
     },
     {
      "chu": "Bên thì ham xem cái mới, bên thì giữ nếp cũ. Mang món gì lạ về, chắc bạn xem cho hết rồi cũng tìm cho nó một chỗ cất.",
      "tuViet": true
     }
    ],
    "tri+tri": [
     {
      "chu": "Hai chỗ đều bảo bạn hay để ý, hay nghĩ ngợi. Người ta đố chưa hết câu, chắc trong đầu bạn đã bắt đầu đoán rồi.",
      "tuViet": true
     },
     {
      "chu": "Ham hỏi lại gặp ham xem. Đi bộ với bạn chắc vui lắm, vì cái biển nào, cái cây nào bạn cũng muốn dừng lại xem một lúc.",
      "tuViet": true
     }
    ],
    "tri+loi": [
     {
      "chu": "Nghĩ tới đâu bạn nói được tới đó. Chuyện có rối, bạn ngồi kể lại một lượt, bà đoán người nghe cũng thấy dễ.",
      "tuViet": true
     },
     {
      "chu": "Bạn để ý thì nhiều mà lại thích kể. Cùng đi một phiên chợ, người ta về với mớ rau, còn bạn chắc về với cả chục chuyện.",
      "tuViet": true
     }
    ],
    "cho|giu": [
     {
      "chu": "Một bên hay đem cho, một bên hay để dành, nghe như hai người ở chung một bếp. Mà bà nghĩ cũng hợp. Có để dành thì lúc ai cần, bạn mới có cái mà đưa.",
      "tuViet": true
     },
     {
      "chu": "Bên thì mở nắp hũ, bên thì đậy lại, tưởng giằng nhau. Bà ghép vào thì thế này: ngày thường bạn cất kỹ, mà ai thiếu thì bạn vẫn xúc cho một bát.",
      "tuViet": true
     }
    ],
    "cho": [
     {
      "chu": "Hai chỗ cùng một nết hay cho. Khách tới nhà bạn, lúc về chắc tay xách nặng hơn lúc tới.",
      "tuViet": true
     },
     {
      "chu": "Gộp vào thì vẫn là chuyện cho với đỡ. Có nải chuối vừa chín, bà đoán bạn bẻ chia cho người ta rồi mới nhớ ra mình chưa nếm.",
      "tuViet": true
     }
    ],
    "kin": [
     {
      "chu": "Cả hai chỗ đều ít lời. Có chuyện gì bà đoán bạn cứ cất trong túi áo, người quen lâu mới được nghe một ít.",
      "tuViet": true
     },
     {
      "chu": "Kín lại gặp kín, nên ai ngồi với bạn phải chịu khó hỏi. Hỏi thăm bạn thì chắc bạn bảo vẫn thường, rồi quay sang hỏi lại người ta.",
      "tuViet": true
     }
    ],
    "noi|kin": [
     {
      "chu": "Một bên thích kể, một bên lại kín như bưng. Bà đoán thế này: chuyện ngoài đường bạn kể vanh vách, còn chuyện của mình thì hỏi mãi bạn mới hé.",
      "tuViet": true
     },
     {
      "chu": "Bên thì rôm rả, bên lại ngồi im. Ghép vào thì bà hiểu: người ta nghe bạn kể cả buổi, về tới nhà mới nhớ ra chưa biết gì về bạn.",
      "tuViet": true
     }
    ],
    "loi+nep": [
     {
      "chu": "Nói chuyện rôm rả mà bạn vẫn nhớ việc. Vui xong thì bạn dọn, hứa ai điều gì thì bạn ghi lại.",
      "tuViet": true
     },
     {
      "chu": "Một bên thích kể, một bên thích đâu vào đấy. Nên chuyện bạn kể chắc có đầu có đuôi, kể xong vẫn kịp giờ thổi cơm.",
      "tuViet": true
     }
    ],
    "giu": [
     {
      "chu": "Gom lại thì ra cái nết biết giữ. Hộp bánh ăn hết rồi, chắc bạn cũng rửa sạch cất đi, thế nào chẳng có lúc dùng.",
      "tuViet": true
     },
     {
      "chu": "Cả hai đều là chuyện giữ, giữ đồ rồi giữ nếp. Bà đoán nhà bạn có cái ấm cũ lắm rồi mà vẫn nằm đúng chỗ ấy.",
      "tuViet": true
     }
    ],
    "nep+nep": [
     {
      "chu": "Nếp lại thêm nếp. Dùng xong cái kéo, chắc bạn cất về chỗ cũ, tối mất điện sờ tay vào cũng thấy.",
      "tuViet": true
     },
     {
      "chu": "Hai chỗ cùng một ý là bạn làm gì cũng có trước có sau. Cuối ngày bà đoán bạn nhìn quanh một lượt, không sót món nào mới đi nghỉ.",
      "tuViet": true
     }
    ],
    "ben": [
     {
      "chu": "Hai chỗ gặp nhau ở cái nết từ tốn. Bà nghĩ tới người đi bộ đường xa, chẳng chạy bước nào, mà nhìn lại đã qua mấy cây cầu.",
      "tuViet": true
     },
     {
      "chu": "Gom lại thì vẫn một chuyện là bạn không vội. Nồi cơm người ta mở vung ba lần, chắc bạn cứ ngồi đợi cho nó chín.",
      "tuViet": true
     }
    ],
    "loi+loi": [
     {
      "chu": "Đã thích kể lại thích chữ, nên bạn ngồi đâu chắc ấm trà ở đó nguội. Ai cũng mải nghe, chẳng ai nhớ mà rót.",
      "tuViet": true
     },
     {
      "chu": "Vẫn là chuyện lời ăn tiếng nói cả. Nhà ai cần viết tấm thiệp hay kể lại chuyện cũ, bà đoán người ta gọi bạn đầu tiên.",
      "tuViet": true
     }
    ],
    "noi": [
     {
      "chu": "Đã hay nói lại thêm hay kể, thì bạn ngồi đâu chắc chỗ ấy ít khi im. Bà ngồi đây nghe cũng vui lây.",
      "tuViet": true
     },
     {
      "chu": "Hai bên rủ nhau nói cùng một chuyện. Bà đoán bạn đi chợ về là có cái để kể, rổ rau chưa kịp đặt xuống đã kể rồi.",
      "tuViet": true
     }
    ]
   },
   "MAY": {
    "bo": {
     "long-may": {
      "truoc": "Khuôn mặt này, bà nhìn là thấy đôi mày trước.",
      "khac": "Mà nhìn tới đôi mày thì lại khác.",
      "giong": "Nhìn sang đôi mày, bà thấy cũng một ý ấy.",
      "them": "Rồi bà nhìn sang đôi mày.",
      "quayLai": "Quay lại đôi mày một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ đôi mày xem nào."
     },
     "mat": {
      "truoc": "Khuôn mặt này, bà nhìn là thấy đôi mắt trước.",
      "khac": "Thế mà đôi mắt lại nói chuyện khác.",
      "giong": "Tới đôi mắt thì bà lại thấy y như vậy.",
      "them": "Còn đôi mắt thì kể thêm một chuyện nữa.",
      "quayLai": "Vẫn chuyện đôi mắt, bà hỏi bạn câu này.",
      "themMo": "Bạn hỏi đôi mắt thì bà nói thế này."
     },
     "mui": {
      "truoc": "Bà nhìn một lượt thì mắt bà dừng ở cái mũi.",
      "khac": "Tới cái mũi thì bà thấy một ý khác hẳn.",
      "giong": "Bà nhìn tới cái mũi, lại gặp đúng ý ấy.",
      "them": "Bạn nhìn tiếp cái mũi với bà.",
      "quayLai": "Quay lại cái mũi một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ cái mũi xem nào."
     },
     "mieng": {
      "truoc": "Bà nhìn một lượt thì dừng lại ở khuôn miệng.",
      "khac": "Mà nhìn tới khuôn miệng thì lại khác.",
      "giong": "Nhìn sang khuôn miệng, bà thấy cũng một ý ấy.",
      "them": "Rồi bà nhìn sang khuôn miệng.",
      "quayLai": "Vẫn chuyện khuôn miệng, bà hỏi bạn câu này.",
      "themMo": "Bạn hỏi khuôn miệng thì bà nói thế này."
     },
     "tai": {
      "truoc": "Nhìn thẳng khuôn mặt này, bà để ý đôi tai trước tiên.",
      "khac": "Thế mà đôi tai lại nói chuyện khác.",
      "giong": "Tới đôi tai thì bà lại thấy y như vậy.",
      "them": "Còn đôi tai thì kể thêm một chuyện nữa.",
      "quayLai": "Quay lại đôi tai một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ đôi tai xem nào."
     },
     "tran": {
      "truoc": "Khuôn mặt này, bà nhìn vầng trán trước đã.",
      "khac": "Tới vầng trán thì bà thấy một ý khác hẳn.",
      "giong": "Bà nhìn tới vầng trán, lại gặp đúng ý ấy.",
      "them": "Bạn nhìn tiếp vầng trán với bà.",
      "quayLai": "Vẫn chuyện vầng trán, bà hỏi bạn câu này.",
      "themMo": "Bạn hỏi vầng trán thì bà nói thế này."
     },
     "an-duong": {
      "truoc": "Bà nhìn ngay vào khoảng giữa hai đầu mày của bạn.",
      "khac": "Mà nhìn tới khoảng giữa hai đầu mày thì lại khác.",
      "giong": "Nhìn sang khoảng giữa hai đầu mày, bà thấy cũng một ý ấy.",
      "them": "Rồi bà nhìn sang khoảng giữa hai đầu mày.",
      "quayLai": "Quay lại khoảng giữa hai đầu mày một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ khoảng giữa hai đầu mày xem nào."
     },
     "go-ma": {
      "truoc": "Nhìn khuôn mặt này, bà để ý hai gò má trước tiên.",
      "khac": "Thế mà hai gò má lại nói chuyện khác.",
      "giong": "Tới hai gò má thì bà lại thấy y như vậy.",
      "them": "Còn hai gò má thì kể thêm một chuyện nữa.",
      "quayLai": "Vẫn chuyện hai gò má, bà hỏi bạn câu này.",
      "themMo": "Bạn hỏi hai gò má thì bà nói thế này."
     },
     "cam": {
      "truoc": "Khuôn mặt này, bà nhìn xuống cái cằm trước đã.",
      "khac": "Tới cái cằm thì bà thấy một ý khác hẳn.",
      "giong": "Bà nhìn tới cái cằm, lại gặp đúng ý ấy.",
      "them": "Bạn nhìn tiếp cái cằm với bà.",
      "quayLai": "Quay lại cái cằm một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ cái cằm xem nào."
     },
     "dang-mat": {
      "truoc": "Bà chưa nhìn mắt mũi vội, bà nhìn cả khuôn mặt trước đã.",
      "khac": "Mà nhìn tới đường viền khuôn mặt thì lại khác.",
      "giong": "Nhìn sang đường viền khuôn mặt, bà thấy cũng một ý ấy.",
      "them": "Rồi bà nhìn sang đường viền khuôn mặt.",
      "quayLai": "Vẫn chuyện đường viền khuôn mặt, bà hỏi bạn câu này.",
      "themMo": "Bạn hỏi đường viền khuôn mặt thì bà nói thế này."
     },
     "tam-dinh": {
      "truoc": "Bà lùi lại một chút, nhìn khuôn mặt từ trên xuống dưới.",
      "khac": "Thế mà ba phần của khuôn mặt lại nói chuyện khác.",
      "giong": "Tới ba phần của khuôn mặt thì bà lại thấy y như vậy.",
      "them": "Còn ba phần của khuôn mặt thì kể thêm một chuyện nữa.",
      "quayLai": "Quay lại ba phần của khuôn mặt một chút, bà hỏi thật nhé.",
      "themMo": "Để bà nhìn kỹ ba phần của khuôn mặt xem nào."
     }
    },
    "hoiThat": [
     "Bà hỏi thật nhé.",
     "Chỗ này bà muốn hỏi bạn."
    ],
    "danMot": [
     "Bà chỉ dặn một câu.",
     "Còn một câu bà dặn riêng."
    ]
   },
   "CHON": {
    "TRUC": {
     "nhip": [
      "nhanh",
      "ben"
     ],
     "loi": [
      "noi",
      "kin"
     ],
     "tay": [
      "cho",
      "giu"
     ],
     "y": [
      "mem",
      "quyet"
     ]
    },
    "CD": [
     "long",
     "tri",
     "chi",
     "loi",
     "nep",
     "hoa"
    ],
    "RO": [
     "mat",
     "long-may",
     "mieng",
     "mui",
     "dang-mat",
     "cam",
     "tran",
     "go-ma",
     "tai",
     "an-duong",
     "tam-dinh"
    ],
    "NGA": [
     "long+chi",
     "long+nep",
     "tri+nep",
     "tri+hoa",
     "chi+hoa",
     "loi+nep",
     "loi+hoa"
    ]
   },
   "CHUNG": {
    "chao": [
     {
      "chu": "Mời bạn ngồi xuống đây với bà. Bà tên Nhân, tay còn dính đất, bạn đừng ngại nhé.",
      "tuViet": true
     },
     {
      "chu": "Người xưa hay nhìn nét mặt để đoán tính nết, chuyện ấy đã hơn hai nghìn năm. Bạn thấy nét nào giống mình thì chạm vào, bà nặn lên khuôn đất này rồi kể cho nghe.",
      "nguon": [
       "TUAN",
       "PKB"
      ],
      "mucTin": "khá chắc"
     }
    ],
    "soiGuong": [
     {
      "chu": "Bạn đứng trước gương, để mặt nghỉ rồi nhìn thẳng. Không cần giống hệt, thấy dáng nào gần nhất thì chạm vào.",
      "tuViet": true
     },
     {
      "chu": "Bà không xin ảnh, cũng không bật máy quay. Bạn chọn gì bà nặn xong là thôi, không cất lại.",
      "tuViet": true
     }
    ],
    "boQua": [
     {
      "chu": "Bỏ qua cũng được. Nhiều nét nằm giữa hai dáng, người xưa không tả hết.",
      "tuViet": true
     }
    ],
    "doiY": [
     {
      "chu": "Đổi ý cũng không sao, đất còn mềm.",
      "tuViet": true
     }
    ],
    "dangNan": [
     {
      "chu": "Để bà nhúng tay vào nước, xoa lại một lượt cho liền, rồi đem nung.",
      "tuViet": true
     }
    ],
    "nanXong": [
     {
      "chu": "Ra lò rồi đây. Bà nặn nhẹ tay hơn lúc bạn chọn, vì lúc chọn phải làm đậm cho dễ thấy.",
      "tuViet": true
     }
    ],
    "xemMau": [
     {
      "chu": "Khuôn mặt này bà nặn thử, toàn nét mẫu, chưa phải nét của bạn.",
      "tuViet": true
     },
     {
      "chu": "Bà cứ nói như người có khuôn mặt ấy đang ngồi đây. Bạn nghe cho biết cách bà xem.",
      "tuViet": true
     }
    ],
    "khongNet": [
     {
      "chu": "Bạn để trống cả nên khuôn mặt vẫn trơn như quả trứng, bà chưa có gì để kể.",
      "tuViet": true
     },
     {
      "chu": "Cũng không sao. Bạn cứ mở từng dáng ra, nghe như nghe chuyện xưa.",
      "tuViet": true
     }
    ],
    "motNet": [
     {
      "chu": "Bạn mới chọn một nét nên bà chưa ghép được với gì. Thế thì bà nói kỹ một nét này với bạn.",
      "tuViet": true
     }
    ],
    "itNet": [
     {
      "chu": "Mấy chỗ bạn để trống thì bà không đoán thêm. Bạn chọn nét nào, bà nói nét ấy.",
      "tuViet": true
     }
    ],
    "conNet": [
     {
      "chu": "Bạn chọn nhiều nét nên bà mới nói được năm chỗ, chỗ còn lại bà để dành.",
      "tuViet": true
     }
    ],
    "moiThem": [
     {
      "chu": "Còn sáu chỗ nữa bà chưa nặn. Có vầng trán, khoảng giữa hai đầu mày, hai gò má và cái cằm. Rồi tới dáng mặt với ba phần của khuôn mặt.",
      "tuViet": true
     },
     {
      "chu": "Bạn thích thì bà nặn tiếp. Còn muốn dừng ở đây cũng được.",
      "tuViet": true
     }
    ],
    "raHoiThem": [
     {
      "chu": "Đó mới là nét lớn. Giờ bà kể kỹ từng chuyện cho bạn nghe.",
      "tuViet": true
     }
    ],
    "raDiLam": [
     {
      "chu": "Bạn hỏi chuyện đi làm, đi học thì bà đoán thế này.",
      "tuViet": true
     }
    ],
    "raNguoiNha": [
     {
      "chu": "Còn với người trong nhà thì bà nghĩ bạn thế này.",
      "tuViet": true
     }
    ],
    "raLucMet": [
     {
      "chu": "Lúc mệt thì mỗi người một kiểu, để bà đoán thử kiểu của bạn.",
      "tuViet": true
     }
    ],
    "raCachXem": [
     {
      "chu": "Bạn hỏi người xưa xem mặt ra sao thì để bà kể.",
      "tuViet": true
     }
    ],
    "raCoDung": [
     {
      "chu": "Nhìn mặt mà đoán tính thì có đúng được mấy đâu. Bạn hỏi thì bà nói cho rõ.",
      "tuViet": true
     }
    ],
    "sachLech": [
     {
      "chu": "Chuyện xem mặt ngày xưa gom từ nhiều bài cũ lại. Nên cùng một nét mà chỗ này khen, chỗ kia lại chê.",
      "tuViet": true
     },
     {
      "chu": "Gặp nét như thế thì bà theo chỗ khen. Bà cũng nói luôn cho bạn biết là các cụ chưa thống nhất.",
      "tuViet": true
     }
    ],
    "dungXetAi": [
     {
      "chu": "Bà dặn lại cho kỹ một câu. Tin ai hay nghi ai, bạn đừng dựa vào nét mặt của họ.",
      "tuViet": true
     }
    ],
    "nanLai": [
     {
      "chu": "Đổi nét thì bà nặn khuôn mới, đất còn nhiều.",
      "tuViet": true
     }
    ],
    "tamBiet": [
     {
      "chu": "Bạn về nhé. Hôm nào muốn soi lại thì bà vo đất, nặn một khuôn khác.",
      "tuViet": true
     }
    ],
    "noiThat": [
     {
      "chu": "Mấy cảnh trong nhà như mâm cơm, chén trà là bà thêm vào cho bạn dễ hình dung. Nhìn mặt đoán tính hay sai lắm, nên chỗ nào giống mình thì giữ, không giống thì thôi.",
      "tuViet": true
     },
     {
      "chu": "Chuyện cơm nước, chuyện hàng xóm là bà kể kèm cho có cảnh. Đoán tính qua nét mặt thì cũng hay nhầm. Câu nào thấy giống mình thì bạn nhặt, còn lại cứ để đấy.",
      "tuViet": true
     },
     {
      "chu": "Người ta nhìn mặt nhau mà đoán thì vẫn hay sai. Cảnh nhà cửa bếp núc cũng là bà thêm vào cho dễ nghe. Bạn nghe cho vui, đúng chỗ nào giữ chỗ ấy.",
      "tuViet": true
     }
    ],
    "ket": [
     {
      "chu": "Các cụ vẫn dặn xem tấm lòng trước, xem nét mặt sau.",
      "nguon": [
       "TTTB4",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     },
     {
      "chu": "Người xưa dặn xem tấm lòng trước. Lòng đổi thì nét mặt cũng đổi theo.",
      "nguon": [
       "TTTB4",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     },
     {
      "chu": "Xem mặt xong, bà nhắc lại lời người xưa: tấm lòng mới là chỗ nên xem trước.",
      "nguon": [
       "TTTB4",
       "TTTB1",
       "PKB"
      ],
      "mucTin": "chắc"
     }
    ],
    "veGoc": [
     {
      "chu": "Bà vuốt chỗ này trơn lại như lúc đầu.",
      "tuViet": true
     }
    ]
   }
  };
  (function gan(ND) {
    ND.timBo = id => ND.BO_PHAN.find(b => b.id === id) || null;
    ND.timDang = id => { const b = ND.timBo(String(id).split('/')[0]); return b && b.dang.find(d => d.id === id) || null; };
    ND.nguonCua = d => (d && d.nguon || []).map(ma => Object.assign({ ma }, ND.NGUON[ma]));
    ND.sachCua = bo => { const m = Object.values(ND.NGUON).filter(n => n.bo === bo); return { ten: m[0].ten, tenHan: m[0].tenHan, link: m.map(n => ({ chuong: n.chuong, url: n.url })) }; };
    ND.moiDoan = () => { const ra = []; (function di(v) { if (!v || typeof v !== 'object') return; if (typeof v.chu === 'string') ra.push(v); else Object.values(v).forEach(di); })(ND); return ra; };
    return ND;
  })(ND);
  if (typeof module === 'object' && module.exports) module.exports = ND;
  root.NoiDung = ND;
})(typeof self !== 'undefined' ? self : globalThis);
